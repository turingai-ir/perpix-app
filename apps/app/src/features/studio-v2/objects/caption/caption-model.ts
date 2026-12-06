import { z } from "zod";

import {
  normalizeTemplate,
  type CaptionTemplate,
  type CaptionWord,
} from "@perpix/caption-renderer";
import { retimeWithOffset } from "../../model/offset-clip";
import type { Timing } from "../../model/timeline";
import { BASE_DEFAULTS, baseObjectSchema, type CanvasSize } from "../base";

const wordSchema: z.ZodType<CaptionWord> = z.object({
  text: z.string(),
  startMs: z.number(),
  endMs: z.number(),
  emphasis: z.boolean().optional(),
  role: z.string().optional(),
  emoji: z.string().optional(),
});

/**
 * The words of a video, drawn in a template over the whole canvas. Their times are in milliseconds in the video's
 * own time, and `offset` is where in it the clip starts, as for a video: moving or trimming the clip shows the
 * words that belong to the moment on screen.
 */
export const captionObjectSchema = baseObjectSchema.extend({
  kind: z.literal("caption"),
  /** Where in the words' time the clip starts, in seconds. */
  offset: z.number().min(0).default(0),
  /** The style it was picked from, to show which one is in use; the template is what is drawn. */
  preset: z.string().optional(),
  words: z.array(wordSchema),
  /** Stored as it was saved and read through the template's own normaliser, which fills in what is missing. */
  template: z
    .unknown()
    .transform((raw): CaptionTemplate => normalizeTemplate(raw)),
});
export type CaptionObject = z.infer<typeof captionObjectSchema>;

export const MIN_CAPTION_SIZE = 24;

/** A caption clip has no length of its own to run out of: its words end where they end, and the clip may go on. */
export const retimeCaption = (
  object: CaptionObject,
  timing: Timing,
): CaptionObject => retimeWithOffset(object, timing, Infinity);

/** What a transcript says: a word and when it was spoken, in milliseconds of the video. */
export interface SpokenWord {
  text: string;
  startMs: number;
  endMs: number;
}

/** A caption that runs with a video clip: the same place on the timeline and the same moment of the video. */
export const captionForVideo = (
  video: Timing & { offset: number },
  spoken: readonly SpokenWord[],
  canvas: CanvasSize,
  style?: { uuid: string; config: unknown },
): CaptionObject => ({
  id: crypto.randomUUID(),
  kind: "caption",
  offset: video.offset,
  words: spoken
    .filter((word) => word.text.trim() !== "")
    .map(({ text, startMs, endMs }) => ({ text: text.trim(), startMs, endMs })),
  ...(style ? { preset: style.uuid } : {}),
  template: normalizeTemplate(style?.config),
  x: canvas.width / 2,
  y: canvas.height / 2,
  width: canvas.width,
  height: canvas.height,
  rotation: 0,
  ...BASE_DEFAULTS,
  start: video.start,
  duration: video.duration,
});
