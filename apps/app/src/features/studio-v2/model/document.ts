import { z } from "zod";

/** The version of the document format the editor writes; the backend only stores it next to the document. */
export const DOCUMENT_SCHEMA_VERSION = 1;

export const MIN_ICON_SIZE = 16;

const iconItemSchema = z.object({
  id: z.string(),
  kind: z.literal("icon"),
  /** A key of the icon catalog. */
  icon: z.string(),
  /** The centre of the icon on the canvas, in canvas pixels. */
  x: z.number(),
  y: z.number(),
  /** The side of the icon's square, in canvas pixels. */
  size: z.number().min(MIN_ICON_SIZE),
  rotation: z.number(),
  color: z.string(),
});
export type IconItem = z.infer<typeof iconItemSchema>;

export const designDocumentSchema = z.object({
  items: z.array(iconItemSchema),
});
export type DesignDocument = z.infer<typeof designDocumentSchema>;

export const EMPTY_DOCUMENT: DesignDocument = { items: [] };

/**
 * What the backend sent, as a document. A new design has `{}`, and one this editor cannot read opens empty
 * rather than not at all.
 */
export const parseDocument = (raw: unknown): DesignDocument => {
  const parsed = designDocumentSchema.safeParse(raw);
  return parsed.success ? parsed.data : EMPTY_DOCUMENT;
};

/** The colours an icon can take, as theme-independent values: the canvas is artwork, not UI. */
export const ICON_COLORS = {
  ink: "#18181b",
  white: "#ffffff",
  red: "#ef4444",
  orange: "#f97316",
  yellow: "#eab308",
  green: "#22c55e",
  blue: "#3b82f6",
  purple: "#8b5cf6",
} as const;

export type IconColorName = keyof typeof ICON_COLORS;

export const ICON_COLOR_NAMES = Object.keys(ICON_COLORS) as IconColorName[];

export const DEFAULT_ICON_COLOR: string = ICON_COLORS.ink;

/** A new icon starts a fifth of the shorter side wide, in the middle of the canvas. */
export const newIconItem = (
  icon: string,
  canvas: { width: number; height: number },
  color: string = DEFAULT_ICON_COLOR,
): IconItem => ({
  id: crypto.randomUUID(),
  kind: "icon",
  icon,
  x: canvas.width / 2,
  y: canvas.height / 2,
  size: Math.max(
    MIN_ICON_SIZE,
    Math.round(Math.min(canvas.width, canvas.height) / 5),
  ),
  rotation: 0,
  color,
});
