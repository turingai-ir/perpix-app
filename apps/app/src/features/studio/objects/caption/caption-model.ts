import { z } from "zod";

import {
  normalizeTemplate,
  type CaptionTemplate,
  type CaptionWord,
} from "@perpix/caption-renderer";
import { retimeWithOffset } from "../../model/offset-clip";
import { MAX_SPEED, MIN_SPEED } from "../../model/skips";
import type { Timing } from "../../model/timeline";
import { liftHighlight } from "./highlight/baked";
import {
  BASE_DEFAULTS,
  baseObjectSchema,
  skipsSchema,
  type CanvasSize,
} from "../base";

const wordSchema: z.ZodType<CaptionWord> = z.object({
  text: z.string(),
  startMs: z.number(),
  endMs: z.number(),
  emphasis: z.boolean().optional(),
  role: z.string().optional(),
  emoji: z.string().optional(),
  hint: z.object({ text: z.string(), emoji: z.string() }).optional(),
});

/**
 * "Smart highlight" is a layer over a caption's words, never written into them: whether it is on, how it was set
 * and what the server picked, by each word's start.
 */
export const highlightSchema = z.object({
  on: z.boolean().optional(),
  density: z.enum(["low", "medium", "high"]).default("medium"),
  /** Whether emojis are drawn too; yes when the user never chose. */
  emojis: z.boolean().optional(),
  picks: z
    .object({
      keys: z.array(z.number()),
      emojis: z.array(z.tuple([z.number(), z.string()])),
    })
    .optional(),
  /** Only in captions saved while a run wrote into the words; `liftHighlight` turns it into the layer. */
  autoEmojis: z.array(z.tuple([z.number(), z.string()])).optional(),
  undo: z
    .object({
      words: z.array(
        z.tuple([
          z.number().int(),
          z.boolean().nullable(),
          z.string().nullable(),
        ]),
      ),
      marks: z.string(),
      addedKeyRole: z.boolean(),
    })
    .optional(),
});
export type CaptionHighlight = z.infer<typeof highlightSchema>;

export const TEXT_SCALE = { min: 0.25, max: 1.5, step: 0.05 } as const;

/** The styles are sized by the frame's height, which makes them too large for a tall, narrow one. */
const PORTRAIT_TEXT_SCALE = 0.5;

/**
 * The words of a video, drawn in a template over the whole canvas. Their times are in milliseconds in the video's
 * own time, and `offset` is where in it the clip starts, as for a video: moving or trimming the clip shows the
 * words that belong to the moment on screen.
 */
const captionShape = baseObjectSchema.extend({
  kind: z.literal("caption"),
  /**
   * The video these words were made from. The caption runs exactly with that clip: cutting, trimming or moving
   * the video does the same to it, so it is made once per video and never drifts from it.
   */
  videoId: z.string().optional(),
  /**
   * Whether English words were asked to keep their Latin spelling when the words were made; a caption made before
   * this was kept has none and was made with the default (kept).
   */
  latinWords: z.boolean().optional(),
  /** Where in the words' time the clip starts, in seconds. */
  offset: z.number().min(0).default(0),
  /** What its video leaves out, which its words jump over too. */
  skips: skipsSchema.optional(),
  /** Its video's playback speed multiplier (0.5 to 2); absent means 1. */
  speed: z.number().min(MIN_SPEED).max(MAX_SPEED).optional(),
  /** The style it was picked from, to show which one is in use; the template is what is drawn. */
  preset: z.string().optional(),
  words: z.array(wordSchema),
  /** The words as they were before the user's first edit, to go back to. */
  original: z.array(wordSchema).optional(),
  highlight: highlightSchema.optional(),
  /** How much larger or smaller than its style the text is drawn; absent is the style's own size. */
  textScale: z.number().min(TEXT_SCALE.min).max(TEXT_SCALE.max).optional(),
  /** Stored as it was saved and read through the template's own normaliser, which fills in what is missing. */
  template: z
    .unknown()
    .transform((raw): CaptionTemplate => normalizeTemplate(raw)),
});
export const captionObjectSchema = captionShape.transform(liftHighlight);
export type CaptionObject = z.infer<typeof captionObjectSchema>;

export const MIN_CAPTION_SIZE = 24;

/** A caption clip has no length of its own to run out of: its words end where they end, and the clip may go on. */
export const retimeCaption = (
  object: CaptionObject,
  timing: Timing,
): CaptionObject =>
  // A caption that follows a video is timed by the video alone.
  object.videoId ? object : retimeWithOffset(object, timing, Infinity);

/** What a transcript says: a word and when it was spoken, in milliseconds of the video. */
export interface SpokenWord {
  text: string;
  startMs: number;
  endMs: number;
  hint?: CaptionWord["hint"];
}

/** A caption that runs with a video clip: the same place on the timeline and the same moment of the video. */
export const captionForVideo = (
  video: Timing & { id: string; offset: number },
  spoken: readonly SpokenWord[],
  canvas: CanvasSize,
  style?: { uuid: string; config: unknown },
  latinWords = true,
): CaptionObject => ({
  id: crypto.randomUUID(),
  kind: "caption",
  videoId: video.id,
  offset: video.offset,
  latinWords,
  words: spoken
    .filter((word) => word.text.trim() !== "")
    .map(({ text, startMs, endMs, hint }) => ({
      text: text.trim(),
      startMs,
      endMs,
      ...(hint ? { hint } : {}),
    })),
  ...(style ? { preset: style.uuid } : {}),
  template: normalizeTemplate(style?.config),
  ...(canvas.height > canvas.width ? { textScale: PORTRAIT_TEXT_SCALE } : {}),
  x: canvas.width / 2,
  y: canvas.height / 2,
  width: canvas.width,
  height: canvas.height,
  rotation: 0,
  ...BASE_DEFAULTS,
  start: video.start,
  duration: video.duration,
});
