import { z } from "zod";

import { retimeWithOffset } from "../../model/offset-clip";
import {
  clipMediaAt,
  MAX_SPEED,
  MIN_SPEED,
} from "../../model/skips";
import { roundTime, type Timing } from "../../model/timeline";
import {
  BASE_DEFAULTS,
  baseObjectSchema,
  skipsSchema,
  type CanvasSize,
} from "../base";

/**
 * Where a video came from. A video from the user's device is never uploaded: it is kept in the browser's own
 * storage on that device, and if the browser has let it go, the user picks the same file again. A video from
 * the gallery can always be fetched again.
 */
export const videoSourceSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("local"),
    /** What the file was called, its size and when it was changed: how the same file is known when picked again. */
    name: z.string(),
    size: z.number().nonnegative(),
    lastModified: z.number(),
  }),
  z.object({
    kind: z.literal("gallery"),
    fileId: z.string().min(1),
    name: z.string(),
  }),
]);
export type VideoSource = z.infer<typeof videoSourceSchema>;

export const videoObjectSchema = baseObjectSchema.extend({
  kind: z.literal("video"),
  source: videoSourceSchema,
  /** The name of the copy kept on the device, in the design's own folder. */
  mediaId: z.string().min(1),
  /** How long the whole video is, in seconds. */
  mediaDuration: z.number().positive(),
  /** Where in the video the clip starts, in seconds: trimming the clip's start moves it. */
  offset: z.number().min(0).default(0),
  /** What is left out of the video (the pauses in its speech), as stretches of its file, in order. */
  skips: skipsSchema.optional(),
  /** What the user cut from the video's text. `skips` holds it too; see `model/pauses`. */
  cuts: skipsSchema.optional(),
  /** What the pause trimmer left out, kept apart only while there are text cuts. */
  pauses: skipsSchema.optional(),
  /** Every other stretch between cuts is drawn a little closer, so a jump in the picture reads as an edit. */
  punch: z.boolean().optional(),
  /** Playback speed multiplier (0.5 to 2). Absent means 1 (normal speed). */
  speed: z.number().min(MIN_SPEED).max(MAX_SPEED).optional(),
  hasAudio: z.boolean().default(false),
  /** 0 is silent, 1 is as recorded. */
  volume: z.number().min(0).max(1).default(1),
  /** Whether the sound is played and exported with its noise taken out. Older videos have none: as recorded. */
  denoise: z.boolean().optional(),
});
export type VideoObject = z.infer<typeof videoObjectSchema>;

export const MIN_VIDEO_SIZE = 24;

/** What is learnt about a video by reading it, before it is put on the canvas. */
export interface VideoFacts {
  mediaId: string;
  source: VideoSource;
  width: number;
  height: number;
  duration: number;
  hasAudio: boolean;
  /** The file could be kept on the device; if not, it is here only until the page is left. */
  kept: boolean;
}

/** The moment of the video shown at design time `time`. */
export const mediaTimeAt = (object: VideoObject, time: number): number =>
  clipMediaAt(object, time);

/**
 * A new video fills as much of the canvas as it can without being cut, in the middle, from `timing.start` for
 * as long as the video runs: the design is made longer if it has to be.
 */
export const createVideoObject = (
  facts: VideoFacts,
  canvas: CanvasSize,
  timing: Timing,
): VideoObject => {
  const fit = Math.min(
    canvas.width / facts.width,
    canvas.height / facts.height,
  );
  return {
    id: crypto.randomUUID(),
    kind: "video",
    source: facts.source,
    mediaId: facts.mediaId,
    mediaDuration: facts.duration,
    offset: 0,
    hasAudio: facts.hasAudio,
    volume: 1,
    x: canvas.width / 2,
    y: canvas.height / 2,
    width: Math.max(MIN_VIDEO_SIZE, facts.width * fit),
    height: Math.max(MIN_VIDEO_SIZE, facts.height * fit),
    rotation: 0,
    ...BASE_DEFAULTS,
    start: timing.start,
    duration: roundTime(facts.duration),
  };
};

/** Whether the clip is only a part of its video: it was cut or trimmed. */
export const isTrimmed = (object: VideoObject): boolean =>
  Boolean(object.skips?.length) ||
  Boolean(object.speed && object.speed !== 1) ||
  object.offset > 0.05 ||
  object.duration < object.mediaDuration - 0.05;

/**
 * The clip as it was before any cutting: the whole video, in the place it had when its first moment was where it
 * is now (as far back as the design starts), so what is on screen at a given time stays the same.
 */
export const restoreVideo = (object: VideoObject): VideoObject => {
  const start = Math.max(0, roundTime(object.start - object.offset));
  const offset = roundTime(object.offset - (object.start - start));
  return {
    ...object,
    skips: undefined,
    cuts: undefined,
    pauses: undefined,
    punch: undefined,
    speed: undefined,
    start,
    offset,
    duration: roundTime(object.mediaDuration - offset),
  };
};

/** A new timing for a video's clip: see {@link retimeWithOffset}; the video's own length is its limit. */
export const retimeVideo = (object: VideoObject, timing: Timing): VideoObject =>
  retimeWithOffset(object, timing, object.mediaDuration);
