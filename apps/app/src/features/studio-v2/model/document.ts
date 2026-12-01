import { OBJECT_DEFINITIONS, type DesignObject } from "../objects/registry";

/** The version of the document format the editor writes; the backend only stores it next to the document. */
export const DOCUMENT_SCHEMA_VERSION = 1;

/** What is on the canvas: its objects, bottom first. */
export type DesignDocument = {
  objects: DesignObject[];
};

export const EMPTY_DOCUMENT: DesignDocument = { objects: [] };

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

/** What the backend sent, as a document. A new design has `{}`, which is an empty canvas. */
export const parseDocument = (raw: unknown): DesignDocument => {
  if (!isRecord(raw) || !Array.isArray(raw.objects)) return EMPTY_DOCUMENT;
  return {
    objects: raw.objects.flatMap((object) => parseObject(object) ?? []),
  };
};

export const addObject = (
  document: DesignDocument,
  object: DesignObject,
): DesignDocument => ({ objects: [...document.objects, object] });

/** Puts `object` where the object of the same id was. */
export const replaceObject = (
  document: DesignDocument,
  object: DesignObject,
): DesignDocument => ({
  objects: document.objects.map((current) =>
    current.id === object.id ? object : current,
  ),
});

export const removeObject = (
  document: DesignDocument,
  id: string,
): DesignDocument => ({
  objects: document.objects.filter((object) => object.id !== id),
});
