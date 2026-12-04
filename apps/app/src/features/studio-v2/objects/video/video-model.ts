import { z } from "zod";

import { roundTime, type Timing } from "../../model/timeline";
import { BASE_DEFAULTS, baseObjectSchema, type CanvasSize } from "../base";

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
  hasAudio: z.boolean().default(false),
  /** 0 is silent, 1 is as recorded. */
  volume: z.number().min(0).max(1).default(1),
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
  object.offset + Math.max(0, time - object.start);

/**
 * A new video fills as much of the canvas as it can without being cut, in the middle, from `timing.start` for
 * as long as the video runs: the design is made longer if it has to be.
 */
export const createVideoObject = (
  facts: VideoFacts,
  canvas: CanvasSize,
  timing: Timing,
): VideoObject => {
  const fit = Math.min(canvas.width / facts.width, canvas.height / facts.height);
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

/**
 * A new timing for a video's clip. A clip cannot run past the end of the video, and trimming its start moves the
 * moment the video starts from, so what is on screen at a given time stays the same.
 */
export const retimeVideo = (
  object: VideoObject,
  timing: Timing,
): VideoObject => {
  const startEdgeMoved =
    timing.start + timing.duration === object.start + object.duration &&
    timing.start !== object.start;
  const offset = startEdgeMoved
    ? Math.max(0, object.offset + timing.start - object.start)
    : object.offset;
  const start = startEdgeMoved
    ? object.start + (offset - object.offset)
    : timing.start;
  const end = Math.min(
    timing.start + timing.duration,
    start + object.mediaDuration - offset,
  );
  return {
    ...object,
    offset: roundTime(offset),
    start: roundTime(start),
    duration: roundTime(Math.max(0.1, end - start)),
  };
};
