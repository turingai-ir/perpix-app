import { useEffect, useState } from "react";
import { CanvasSink } from "mediabunny";

import { openVideo } from "../services/media-input";
import { resolveMedia } from "../services/video-media";
import { BAR_HEIGHT } from "../model/timeline-style";
import type { DesignObject } from "../objects/registry";
import type { VideoObject } from "../objects/video/video-model";

/** The most frames taken from one video, whatever its length: enough for a strip, little memory. */
const MAX_FRAMES = 40;
/** Frames are decoded twice the bar's height, for sharp screens. */
const FRAME_HEIGHT = BAR_HEIGHT * 2;

/** A video's frames at even steps through its file, and where they go along a clip. */
export interface Filmstrip {
  /** The frames to draw along a clip that starts `offset` seconds into the file and lasts `duration`. */
  place: (
    offset: number,
    duration: number,
    pixelsPerSecond: number,
  ) => { image: CanvasImageSource; x: number; width: number }[];
}

async function decodeFilmstrip(file: Blob): Promise<Filmstrip | null> {
  const input = openVideo(file);
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track || !(await track.canDecode())) return null;
    const length = await input.computeDuration();
    const count = Math.max(1, Math.min(MAX_FRAMES, Math.ceil(length)));
    const step = length / count;
    const height = FRAME_HEIGHT;
    const width = Math.round(
      (height * track.displayWidth) / track.displayHeight,
    );
    const sink = new CanvasSink(track, { width, height, fit: "fill" });
    const frames: CanvasImageSource[] = [];
    const times = Array.from({ length: count }, (_, index) => index * step);
    for await (const frame of sink.canvasesAtTimestamps(times)) {
      if (frame) frames.push(frame.canvas);
    }
    if (!frames.length) return null;
    const tile = (BAR_HEIGHT * width) / height;
    return {
      place: (offset, duration, pixelsPerSecond) => {
        const placed = [];
        for (let x = 0; x < duration * pixelsPerSecond; x += tile) {
          const time = offset + x / pixelsPerSecond;
          const index = Math.min(frames.length - 1, Math.floor(time / step));
          placed.push({ image: frames[index]!, x, width: tile });
        }
        return placed;
      },
    };
  } catch {
    // Without its frames a clip is still shown, in its colour.
    return null;
  } finally {
    input.dispose();
  }
}

const strips = new Map<string, Promise<Filmstrip | null>>();
/**
 * One filmstrip is decoded at a time. A phone allows only a few hardware decoders at once (iOS above all), and
 * the ones that play the design must not lose theirs to a strip.
 */
let queue: Promise<unknown> = Promise.resolve();
const inQueue = <T>(job: () => Promise<T>): Promise<T> => {
  const next = queue.then(job, job);
  queue = next.catch(() => {});
  return next;
};

/**
 * The filmstrip of every video in the design, by `mediaId`, decoded once per video and kept for the visit. A
 * video whose file is not on this device has none, and its clip is drawn in its colour.
 */
export function useFilmstrips(
  designId: string,
  objects: readonly DesignObject[],
): ReadonlyMap<string, Filmstrip> {
  const [ready, setReady] = useState<ReadonlyMap<string, Filmstrip>>(new Map());
  const videos = objects.filter(
    (object): object is VideoObject => object.kind === "video",
  );
  const wanted = [...new Set(videos.map((video) => video.mediaId))]
    .sort()
    .join(",");

  useEffect(() => {
    let live = true;
    for (const video of videos) {
      const key = `${designId}/${video.mediaId}`;
      if (!strips.has(key)) {
        strips.set(
          key,
          resolveMedia(designId, video)
            .then((file) =>
              file ? inQueue(() => decodeFilmstrip(file)) : null,
            )
            .catch(() => null),
        );
      }
      void strips.get(key)!.then((strip) => {
        // A video not here yet (picked again later) is tried again next time.
        if (!strip) strips.delete(key);
        if (!live || !strip) return;
        setReady((current) => {
          if (current.get(video.mediaId) === strip) return current;
          return new Map(current).set(video.mediaId, strip);
        });
      });
    }
    return () => {
      live = false;
    };
    // The videos are named by `wanted`; a change of anything else in them does not change their frames.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [designId, wanted]);

  return ready;
}
