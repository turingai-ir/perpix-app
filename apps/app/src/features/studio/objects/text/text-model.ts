import { z } from "zod";

import { LOOK_IDS, fxSchema } from "../../model/look";
import { PALETTE } from "../../model/palette";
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
  /** The side of the screen picked for the lines; it wins over `align` (see `align.ts`). */
  alignSide: z.enum(["left", "center", "right"]).optional(),
  /** A colour behind the text, as on a caption. */
  highlight: z.string().optional(),
  /** Optional font family override; defaults to the built-in studio font. */
  fontFamily: z.string().optional(),
  /** Optional outline colour and width in canvas pixels. */
  strokeColor: z.string().optional(),
  strokeWidth: z.number().min(0).max(24).optional(),
  /** Soft drop shadow behind the text for legibility over bright footage. */
  shadow: z.boolean().optional(),
  look: z.enum(LOOK_IDS).optional(),
  fx: fxSchema.optional(),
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
  fontFamily?: string,
): number =>
  fitHeight(text, fontSize, width, measureIn(fontSize, weight, fontFamily));

/** A new text's weight, and its outline as a share of its size: it has to read over any picture. */
const NEW_WEIGHT = 800;
const NEW_STROKE = 1 / 16;

/** A new text is most of the canvas wide, in the middle of it: white with a dark outline, sized with the canvas. */
export const createTextObject = (
  text: string,
  canvas: CanvasSize,
  timing: Timing,
): TextObject => {
  const fontSize = Math.round(Math.min(canvas.width, canvas.height) / 12);
  const width = Math.round(canvas.width * 0.8);
  const height = heightFor(text, fontSize, width, NEW_WEIGHT);
  return {
    id: crypto.randomUUID(),
    kind: "text",
    text,
    fontSize,
    color: PALETTE.white,
    weight: NEW_WEIGHT,
    align: "center",
    strokeColor: "#000000",
    strokeWidth: Math.min(24, Math.round(fontSize * NEW_STROKE)),
    x: canvas.width / 2,
    y: canvas.height / 2,
    width,
    height,
    rotation: 0,
    ...BASE_DEFAULTS,
    ...timing,
  };
};
