import { OBJECT_DEFINITIONS, type DesignObject } from "../objects/registry";
import {
  DEFAULT_DURATION,
  MAX_DURATION,
  MIN_DURATION,
  fitClip,
} from "./timeline";

/** The version of the document format the editor writes; the backend only stores it next to the document. */
export const DOCUMENT_SCHEMA_VERSION = 1;

/** What is on the canvas and when: how long the design runs, and its objects, bottom first. */
export type DesignDocument = {
  /** In seconds. */
  duration: number;
  objects: DesignObject[];
};

export const EMPTY_DOCUMENT: DesignDocument = {
  duration: DEFAULT_DURATION,
  objects: [],
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

/**
 * Reads one stored object with the definition of its kind. One it cannot read (a kind this editor does not know,
 * a damaged one) is left out, so it costs that object and not the whole design.
 */
const parseObject = (raw: unknown): DesignObject | null => {
  if (!isRecord(raw) || typeof raw.kind !== "string") return null;
  if (!Object.hasOwn(OBJECT_DEFINITIONS, raw.kind)) return null;
  const definition =
    OBJECT_DEFINITIONS[raw.kind as keyof typeof OBJECT_DEFINITIONS];
  const parsed = definition.schema.safeParse(raw);
  return parsed.success ? parsed.data : null;
};

/** What the backend sent, as a document. A new design has `{}`, which is an empty canvas of the usual length. */
export const parseDocument = (raw: unknown): DesignDocument => {
  if (!isRecord(raw)) return EMPTY_DOCUMENT;
  const duration =
    typeof raw.duration === "number" && Number.isFinite(raw.duration)
      ? Math.min(Math.max(raw.duration, MIN_DURATION), MAX_DURATION)
      : DEFAULT_DURATION;
  const objects = Array.isArray(raw.objects)
    ? raw.objects.flatMap((object) => parseObject(object) ?? [])
    : [];
  // A clip that runs past the end (the design was made shorter elsewhere) is fitted back in.
  return {
    duration,
    objects: objects.map((object) => ({
      ...object,
      ...fitClip(object, duration),
    })),
  };
};

export const addObject = (
  document: DesignDocument,
  object: DesignObject,
): DesignDocument => ({
  ...document,
  objects: [...document.objects, object],
});

/** Puts `object` where the object of the same id was. */
export const replaceObject = (
  document: DesignDocument,
  object: DesignObject,
): DesignDocument => ({
  ...document,
  objects: document.objects.map((current) =>
    current.id === object.id ? object : current,
  ),
});

export const removeObject = (
  document: DesignDocument,
  id: string,
): DesignDocument => ({
  ...document,
  objects: document.objects.filter((object) => object.id !== id),
});

/** The design made `duration` seconds long; clips that no longer fit are shortened or moved in. */
export const setDuration = (
  document: DesignDocument,
  duration: number,
): DesignDocument => {
  const total = Math.min(Math.max(duration, MIN_DURATION), MAX_DURATION);
  return {
    duration: total,
    objects: document.objects.map((object) => ({
      ...object,
      ...fitClip(object, total),
    })),
  };
};
