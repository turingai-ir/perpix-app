import { z } from "zod";

import { DEFAULT_COLOR } from "../../model/palette";
import type { Timing } from "../../model/timeline";
import { BASE_DEFAULTS, baseObjectSchema, type CanvasSize } from "../base";
import { fitHeight } from "./text-layout";
import { measureIn } from "./text-measure";

export const textObjectSchema = baseObjectSchema.extend({
  kind: z.literal("text"),
  text: z.string(),
  /** In canvas pixels. */
  fontSize: z.number().positive(),
  color: z.string(),
  /** Older texts have none of these: regular, aligned to where the text starts, with nothing behind it. */
  weight: z.number().min(100).max(900).optional(),
  align: z.enum(["start", "center", "end"]).optional(),
  /** A colour behind the text, as on a caption. */
  highlight: z.string().optional(),
});
export type TextObject = z.infer<typeof textObjectSchema>;

export const MIN_TEXT_SIZE = 24;
export const MIN_FONT_SIZE = 12;
export const MAX_FONT_SIZE = 400;

/** The box height that holds the object's text, which has to follow every change of text, size or width. */
export const heightFor = (
  text: string,
  fontSize: number,
  width: number,
  weight?: number,
): number => fitHeight(text, fontSize, width, measureIn(fontSize, weight));

/** A new text is half the canvas wide, in the middle of it, in a size that grows with the canvas. */
export const createTextObject = (
  text: string,
  canvas: CanvasSize,
  timing: Timing,
): TextObject => {
  const fontSize = Math.round(Math.min(canvas.width, canvas.height) / 12);
  const width = Math.round(canvas.width / 2);
  const height = heightFor(text, fontSize, width);
  return {
    id: crypto.randomUUID(),
    kind: "text",
    text,
    fontSize,
    color: DEFAULT_COLOR,
    x: canvas.width / 2,
    y: canvas.height / 2,
    width,
    height,
    rotation: 0,
    ...BASE_DEFAULTS,
    ...timing,
  };
};
