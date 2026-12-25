import type { MediaFile } from "../storage/media-file";
import { useEffect, useState } from "react";

import { createWorkerPort } from "@/shared/lib/worker";
import { decodesInWorker } from "../services/engine-capability";
import {
  decodeStripFrames,
  type StripFrames,
} from "../services/filmstrip-frames";
import { ledger } from "../services/resource-ledger";
import type { FilmstripApi } from "../workers/filmstrip.worker";
import { loadProxy } from "../services/proxy-media";
import { resolveMedia } from "../services/video-media";
import { BAR_HEIGHT } from "../model/timeline-style";
import type { DesignObject } from "../objects/registry";
import type { VideoObject } from "../objects/video/video-model";

/** A video's frames at even steps through its file, and where they go along a clip. */
export interface Filmstrip {
  /** The frames to draw along a clip that lasts `duration`; `mediaAt` says which moment of the file each second of it is. */
  place: (
    mediaAt: (seconds: number) => number,
    duration: number,
    pixelsPerSecond: number,
  ) => { image: CanvasImageSource; x: number; width: number }[];
}

interface StripEntry {
  strip: Filmstrip;
  dispose: () => void;
}

function toFilmstrip({ frames, step, width, height }: StripFrames): StripEntry {
  const releases = frames.map((frame) =>
    "close" in frame && typeof frame.close === "function"
      ? ledger.open("bitmap")
      : null,
  );
  const tile = (BAR_HEIGHT * width) / height;
  return {
    strip: {
      place: (mediaAt, duration, pixelsPerSecond) => {
        const placed = [];
        for (let x = 0; x < duration * pixelsPerSecond; x += tile) {
          const time = mediaAt(x / pixelsPerSecond);
          const index = Math.min(frames.length - 1, Math.floor(time / step));
          placed.push({ image: frames[index]!, x, width: tile });
        }
        return placed;
      },
    },
    dispose: () => {
      frames.forEach((frame, index) => {
        if ("close" in frame && typeof frame.close === "function") {
          frame.close();
          releases[index]?.();
        }
      });
    },
  };
}

/** In Chromium the frames are decoded in a Worker, and come back as bitmaps; elsewhere on this thread. */
async function decodeFilmstrip(file: MediaFile): Promise<StripEntry | null> {
  if (!decodesInWorker()) {
    const strip = await decodeStripFrames(file);
    return strip && toFilmstrip(strip);
  }
  const port = createWorkerPort<FilmstripApi>(
    new Worker(new URL("../workers/filmstrip.worker.ts", import.meta.url), {
      type: "module",
    }),
  );
  const releaseWorker = ledger.open("worker");
  try {
    const strip = await port.api.decode(file);
    return strip && toFilmstrip(strip);
  } catch {
    return null;
  } finally {
    port.dispose();
    releaseWorker();
  }
}

interface CachedStrip {
  promise: Promise<StripEntry | null>;
  refs: number;
  entry: StripEntry | null;
}

const strips = new Map<string, CachedStrip>();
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

const releaseStrip = (key: string) => {
  const cached = strips.get(key);
  if (!cached) return;
  cached.refs -= 1;
  if (cached.refs > 0) return;
  strips.delete(key);
  cached.entry?.dispose();
  cached.entry = null;
};

/**
 * The filmstrip of every video in the design, by `mediaId`, decoded once per video and freed when no view
 * holds it anymore. A video whose file is not on this device has none, and its clip is drawn in its colour.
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
    const heldKeys: string[] = [];
    for (const video of videos) {
      const key = `${designId}/${video.mediaId}`;
      if (heldKeys.includes(key)) continue;
      heldKeys.push(key);
      let cached = strips.get(key);
      if (!cached) {
        const created: CachedStrip = {
          refs: 0,
          entry: null,
          promise: resolveMedia(designId, video)
            .then((file) =>
              file
                ? inQueue(async () =>
                    // Thumbnails are small: the 360p copy gives the same strip for a fraction of the decoding.
                    decodeFilmstrip(
                      (await loadProxy(designId, video.mediaId)) ?? file,
                    ),
                  )
                : null,
            )
            .then((entry) => {
              if (!strips.has(key) || created.refs <= 0) {
                entry?.dispose();
                return null;
              }
              created.entry = entry;
              return entry;
            })
            .catch(() => null),
        };
        cached = created;
        strips.set(key, cached);
      }
      cached.refs += 1;
      void cached.promise.then((entry) => {
        // A video not here yet (picked again later) is tried again next time.
        if (!entry) {
          if (strips.get(key) === cached) strips.delete(key);
          return;
        }
        if (!live) return;
        setReady((current) => {
          if (current.get(video.mediaId) === entry.strip) return current;
          return new Map(current).set(video.mediaId, entry.strip);
        });
      });
    }
    return () => {
      live = false;
      for (const key of heldKeys) releaseStrip(key);
    };
    // The videos are named by `wanted`; a change of anything else in them does not change their frames.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [designId, wanted]);

  return ready;
}
