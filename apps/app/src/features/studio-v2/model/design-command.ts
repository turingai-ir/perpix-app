import { z } from "zod";

import type { CanvasSize } from "../objects/base";
import { createIconObject } from "../objects/icon/icon-model";
import { OBJECT_DEFINITIONS, type DesignObject } from "../objects/registry";
import { createTextObject, heightFor } from "../objects/text/text-model";
import { effectSchema } from "./animation/animation";
import { setDuration, type DesignDocument } from "./document";
import { DEFAULT_CLIP, MAX_DURATION, MIN_DURATION, fitClip } from "./timeline";

/** The fields of an object a command may change; the ones that do not fit the object's kind are dropped. */
const patchSchema = z
  .object({
    x: z.number(),
    y: z.number(),
    width: z.number().positive(),
    height: z.number().positive(),
    rotation: z.number(),
    opacity: z.number().min(0).max(1),
    start: z.number().min(0),
    duration: z.number().positive(),
    color: z.string(),
    text: z.string(),
    fontSize: z.number().positive(),
    icon: z.string(),
  })
  .partial();

const placement = {
  x: z.number().optional(),
  y: z.number().optional(),
  start: z.number().min(0).optional(),
  duration: z.number().positive().optional(),
  color: z.string().optional(),
};

/**
 * What an assistant may ask the editor to do, as data. Every command is checked before any of them is applied,
 * so a reply that is partly wrong changes nothing.
 */
export const designCommandSchema = z.discriminatedUnion("op", [
  z.object({
    op: z.literal("add"),
    object: z.discriminatedUnion("kind", [
      z.object({
        kind: z.literal("text"),
        text: z.string().min(1),
        fontSize: z.number().positive().optional(),
        ...placement,
      }),
      z.object({ kind: z.literal("icon"), icon: z.string(), ...placement }),
    ]),
  }),
  z.object({ op: z.literal("update"), id: z.string(), patch: patchSchema }),
  z.object({ op: z.literal("remove"), id: z.string() }),
  z.object({
    op: z.literal("animate"),
    id: z.string(),
    /** `null` takes the effect away; leaving it out leaves it as it is. */
    in: effectSchema.nullable().optional(),
    out: effectSchema.nullable().optional(),
  }),
  z.object({
    op: z.literal("setDuration"),
    duration: z.number().min(MIN_DURATION).max(MAX_DURATION),
  }),
]);
export type DesignCommand = z.infer<typeof designCommandSchema>;

export type ParsedCommands =
  | { ok: true; commands: DesignCommand[] }
  | { ok: false; error: string };

/** An assistant's reply as commands, or why it cannot be used. */
export const parseCommands = (raw: unknown): ParsedCommands => {
  const parsed = z.array(designCommandSchema).safeParse(raw);
  return parsed.success
    ? { ok: true, commands: parsed.data }
    : { ok: false, error: parsed.error.message };
};

type Added = Extract<DesignCommand, { op: "add" }>["object"];

const create = (
  added: Added,
  canvas: CanvasSize,
  duration: number,
): DesignObject => {
  const timing = fitClip(
    { start: added.start ?? 0, duration: added.duration ?? DEFAULT_CLIP },
    duration,
  );
  const object =
    added.kind === "text"
      ? createTextObject(added.text, canvas, timing)
      : createIconObject(added.icon, canvas, timing);
  const placed = { ...object, x: added.x ?? object.x, y: added.y ?? object.y };
  if (added.color !== undefined) placed.color = added.color;
  if (added.kind === "text" && added.fontSize !== undefined) {
    const text = { ...placed, fontSize: added.fontSize } as typeof placed;
    return {
      ...text,
      height: heightFor(added.text, added.fontSize, text.width),
    } as DesignObject;
  }
  return placed;
};

/** The object with `patch` applied, read again by its kind's schema, or null if the result is not a valid one. */
const patched = (
  object: DesignObject,
  patch: z.infer<typeof patchSchema>,
  duration: number,
): DesignObject | null => {
  const merged = { ...object, ...patch };
  // A text whose words, size or width changed gets the height that holds them, unless the patch gave one.
  if (
    merged.kind === "text" &&
    patch.height === undefined &&
    (patch.text !== undefined ||
      patch.fontSize !== undefined ||
      patch.width !== undefined)
  ) {
    merged.height = heightFor(merged.text, merged.fontSize, merged.width);
  }
  const definition = OBJECT_DEFINITIONS[object.kind];
  const parsed = definition.schema.safeParse(merged);
  return parsed.success
    ? { ...parsed.data, ...fitClip(parsed.data, duration) }
    : null;
};

/**
 * All the commands as one edit, so the history keeps one step and one undo takes back everything the assistant
 * did. A command about an object that is not there is skipped.
 */
export const commandsRecipe =
  (commands: readonly DesignCommand[], canvas: CanvasSize) =>
  (draft: DesignDocument): void => {
    for (const command of commands) {
      if (command.op === "add") {
        draft.objects.push(create(command.object, canvas, draft.duration));
      } else if (command.op === "setDuration") {
        setDuration(command.duration)(draft);
      } else {
        const index = draft.objects.findIndex(({ id }) => id === command.id);
        if (index < 0) continue;
        if (command.op === "remove") {
          draft.objects.splice(index, 1);
        } else if (command.op === "animate") {
          const target = draft.objects[index]!;
          const animation = { ...target.animation };
          for (const end of ["in", "out"] as const) {
            const effect = command[end];
            if (effect === null) delete animation[end];
            else if (effect !== undefined) animation[end] = effect;
          }
          target.animation = animation;
        } else {
          const next = patched(
            draft.objects[index]!,
            command.patch,
            draft.duration,
          );
          if (next) draft.objects[index] = next;
        }
      }
    }
  };

/** Where an assistant is asked for commands: the backend's AI, a fake in a test. */
export interface DesignAssistant {
  propose: (prompt: string, document: DesignDocument) => Promise<unknown>;
}
