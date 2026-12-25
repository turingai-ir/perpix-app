import { OBJECT_DEFINITIONS, type DesignObject } from "../objects/registry";
import {
  DEFAULT_DURATION,
  MAX_DURATION,
  MIN_DURATION,
  endOf,
  fitClip,
} from "./timeline";
import {
  DEFAULT_BACKGROUND,
  parseBackground,
  type Background,
} from "./background";

/** The newest version of the document format the editor reads; the backend only stores it next to the document. */
export const DOCUMENT_SCHEMA_VERSION = 3;
/** What a document with nothing newer in it is saved as, so older apps still open it. */
const BASE_VERSION = 2;
const ALLOWED_FPS = [24, 30, 60] as const;
const DEFAULT_FPS = 30;
type DocumentFps = (typeof ALLOWED_FPS)[number];

type Raw = Record<string, unknown>;

/** What turns a document of version `n` into one of version `n + 1`. */
const MIGRATIONS: Record<number, (raw: Raw) => Raw> = {
  1: (raw) => ({ ...raw, fps: DEFAULT_FPS }),
  2: (raw) => raw,
};

/** Versions newer than the editor's are not opened: saving them would drop what this editor does not know. */
export const isSupportedVersion = (version: number): boolean =>
  version >= 1 && version <= DOCUMENT_SCHEMA_VERSION;

/** The document brought from version `from` up to the one the editor writes, one step at a time. */
export function migrate(raw: Raw, from: number): Raw {
  let current = raw;
  for (let version = from; version < DOCUMENT_SCHEMA_VERSION; version += 1) {
    current = MIGRATIONS[version]?.(current) ?? current;
  }
  return current;
}

/**
 * What only a version 3 editor reads: an older one would drop it when it saved. A new kind of object or field that
 * must not be lost is one more line here.
 */
const NEEDS_VERSION_3: readonly ((object: DesignObject) => boolean)[] = [
  (object) =>
    object.kind === "video" && Boolean(object.cuts?.length || object.punch),
  (object) => object.kind === "image" || object.kind === "card",
];

/** The version a document is saved as: the oldest one that keeps all of it. */
export const versionOf = (document: DesignDocument): number =>
  document.objects.some((object) =>
    NEEDS_VERSION_3.some((needs) => needs(object)),
  )
    ? DOCUMENT_SCHEMA_VERSION
    : BASE_VERSION;

/** What is on the canvas and when: its frame rate, how long the design runs, and its objects, bottom first. */
export type DesignDocument = {
  /** Frames per second of playback and export. */
  fps: DocumentFps;
  /** In seconds. */
  duration: number;
  /** What is behind every object. */
  background: Background;
  objects: DesignObject[];
};

export const EMPTY_DOCUMENT: DesignDocument = {
  fps: DEFAULT_FPS,
  duration: DEFAULT_DURATION,
  background: DEFAULT_BACKGROUND,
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
export const parseDocument = (
  stored: unknown,
  schemaVersion = 1,
): DesignDocument => {
  if (!isRecord(stored)) return EMPTY_DOCUMENT;
  const raw = migrate(stored, schemaVersion);
  const fps = ALLOWED_FPS.find((allowed) => allowed === raw.fps) ?? DEFAULT_FPS;
  const duration =
    typeof raw.duration === "number" && Number.isFinite(raw.duration)
      ? Math.min(Math.max(raw.duration, MIN_DURATION), MAX_DURATION)
      : DEFAULT_DURATION;
  const objects = Array.isArray(raw.objects)
    ? raw.objects.flatMap((object) => parseObject(object) ?? [])
    : [];
  // A clip that runs past the end (the design was made shorter elsewhere) is fitted back in.
  return {
    fps,
    duration,
    background: parseBackground(raw.background),
    objects: objects.map((object) => ({
      ...object,
      ...fitClip(object, duration),
    })),
  };
};

// Edits are immer recipes: they change a draft, and the history keeps the patches they make.

const fitIntoDocument = (
  draft: DesignDocument,
  object: DesignObject,
): DesignObject => {
  const end = Math.min(MAX_DURATION, endOf(object));
  if (end > draft.duration) draft.duration = end;
  return { ...object, ...fitClip(object, draft.duration) };
};

/**
 * Adds `object`. An object whose clip runs past the end (a video longer than the design) makes the design as
 * long as it needs, up to the longest a design can be, in the same step, so one undo takes both back.
 */
export const addObject = (object: DesignObject) => (draft: DesignDocument) => {
  draft.objects.push(fitIntoDocument(draft, object));
};

/** Removes `oldId` and puts `object` in its place, sizing the design if the new clip runs past the end. */
export const swapObject =
  (oldId: string, object: DesignObject) => (draft: DesignDocument) => {
    const fitted = fitIntoDocument(draft, object);
    const index = draft.objects.findIndex(({ id }) => id === oldId);
    if (index >= 0) {
      draft.objects.splice(index, 1, fitted);
    } else {
      draft.objects.push(fitted);
    }
  };

/** Puts `object` where the object of the same id was. */
export const replaceObject =
  (object: DesignObject) => (draft: DesignDocument) => {
    const index = draft.objects.findIndex(({ id }) => id === object.id);
    if (index >= 0) draft.objects[index] = object;
  };

export const setBackground =
  (background: Background) => (draft: DesignDocument) => {
    draft.background = background;
  };

/** The design made `duration` seconds long; clips that no longer fit are shortened or moved in. */
export const setDuration = (duration: number) => (draft: DesignDocument) => {
  const total = Math.min(Math.max(duration, MIN_DURATION), MAX_DURATION);
  draft.duration = total;
  for (const object of draft.objects) {
    const timing = fitClip(object, total);
    // Only clips that no longer fit are touched, so the patch says what really changed.
    if (timing.start !== object.start) object.start = timing.start;
    if (timing.duration !== object.duration) object.duration = timing.duration;
  }
};
