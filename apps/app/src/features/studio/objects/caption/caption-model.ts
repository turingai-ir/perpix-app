import { z } from "zod";

import {
  normalizeTemplate,
  type CaptionTemplate,
  type CaptionWord,
} from "@perpix/caption-renderer";
import { retimeWithOffset } from "../../model/offset-clip";
import type { Timing } from "../../model/timeline";
import { BASE_DEFAULTS, baseObjectSchema, type CanvasSize } from "../base";
import { withSpeakerRoles } from "./speakers/speakers";

const wordSchema: z.ZodType<CaptionWord> = z.object({
  text: z.string(),
  startMs: z.number(),
  endMs: z.number(),
  emphasis: z.boolean().optional(),
  role: z.string().optional(),
  emoji: z.string().optional(),
  speaker: z.string().optional(),
});

/**
 * What "smart highlight" left on a caption, kept with it so the amount chosen and the "undo" survive closing the
 * panel and reloading the page. The undo holds only the marks the run changed, never the text or the times.
 */
export const highlightSchema = z.object({
  density: z.enum(["low", "medium", "high"]).default("medium"),
  undo: z
    .object({
      /** `[position, emphasis, role]` of each word the run changed, as it was before. */
      words: z.array(
        z.tuple([
          z.number().int(),
          z.boolean().nullable(),
          z.string().nullable(),
        ]),
      ),
      /** The marks of all words as the run left them; the undo is offered only while they are still so. */
      marks: z.string(),
      /** Whether the run gave the template a key style it did not have. */
      addedKeyRole: z.boolean(),
    })
    .optional(),
});
export type CaptionHighlight = z.infer<typeof highlightSchema>;

/**
 * The words of a video, drawn in a template over the whole canvas. Their times are in milliseconds in the video's
 * own time, and `offset` is where in it the clip starts, as for a video: moving or trimming the clip shows the
 * words that belong to the moment on screen.
 */
export const captionObjectSchema = baseObjectSchema.extend({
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
  /** Whether the speakers were told apart when the words were made; a caption made before has none. */
  speakers: z.boolean().optional(),
  /** Where in the words' time the clip starts, in seconds. */
  offset: z.number().min(0).default(0),
  /** The style it was picked from, to show which one is in use; the template is what is drawn. */
  preset: z.string().optional(),
  words: z.array(wordSchema),
  highlight: highlightSchema.optional(),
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
): CaptionObject =>
  // A caption that follows a video is timed by the video alone.
  object.videoId ? object : retimeWithOffset(object, timing, Infinity);

/** What a transcript says: a word and when it was spoken, in milliseconds of the video. */
export interface SpokenWord {
  text: string;
  startMs: number;
  endMs: number;
  /** Who said it (`1`, `2`...), when the speakers were told apart. */
  speaker?: string;
}

const PERSIAN_LETTER = /[\u0600-\u06FF]/;
const PERSIAN_MARKS: Record<string, string> = { "?": "؟", ",": "،", ";": "؛" };

/** Persian is written with its own question mark, comma and semicolon; the model often gives the Latin ones. */
export const persianPunctuation = (text: string): string =>
  PERSIAN_LETTER.test(text)
    ? text.replace(/[?,;]/g, (mark) => PERSIAN_MARKS[mark] ?? mark)
    : text;

/** A caption that runs with a video clip: the same place on the timeline and the same moment of the video. */
export const captionForVideo = (
  video: Timing & { id: string; offset: number },
  spoken: readonly SpokenWord[],
  canvas: CanvasSize,
  style?: { uuid: string; config: unknown },
  latinWords = true,
  speakers = false,
): CaptionObject => {
  const words = spoken
    .filter((word) => word.text.trim() !== "")
    .map(({ text, startMs, endMs, speaker }) => ({
      text: persianPunctuation(text.trim()),
      startMs,
      endMs,
      ...(speakers && speaker !== undefined ? { speaker } : {}),
    }));
  const template = normalizeTemplate(style?.config);
  return {
    id: crypto.randomUUID(),
    kind: "caption",
    videoId: video.id,
    offset: video.offset,
    latinWords,
    ...(speakers ? { speakers } : {}),
    words,
    ...(style ? { preset: style.uuid } : {}),
    template: speakers ? withSpeakerRoles(template, words) : template,
    x: canvas.width / 2,
    y: canvas.height / 2,
    width: canvas.width,
    height: canvas.height,
    rotation: 0,
    ...BASE_DEFAULTS,
    start: video.start,
    duration: video.duration,
  };
};
