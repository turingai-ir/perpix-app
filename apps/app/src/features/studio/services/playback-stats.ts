import { useSyncExternalStore } from "react";

import type { PlaybackEvent } from "../model/playback-event";

export interface PlaybackStats {
  /** Video frames drawn per second, over the last second or so. */
  fps: number;
  /** The share of late frames in the last judged window (0 to 1). */
  lateShare: number;
  /** The longest side the decoder is working at now. */
  side: number;
  downscales: number;
  retries: number;
  failures: number;
  /** The video previews from the small copy rather than the original. */
  proxy: boolean | null;
}

const INTERVAL = 500;
const EMPTY: PlaybackStats = {
  fps: 0,
  lateShare: 0,
  side: 0,
  downscales: 0,
  retries: 0,
  failures: 0,
  proxy: null,
};

let stats = EMPTY;
let frames = 0;
let since = 0;
const listeners = new Set<() => void>();

function publish(next: Partial<PlaybackStats>) {
  stats = { ...stats, ...next };
  listeners.forEach((listener) => listener());
}

/** One video frame reached the canvas. Cheap: it only counts, and publishes twice a second. */
export function recordFrame() {
  const now = performance.now();
  frames++;
  if (since === 0) since = now;
  if (now - since < INTERVAL) return;
  publish({ fps: Math.round((frames * 1000) / (now - since)) });
  frames = 0;
  since = now;
}

export function recordStatsEvent(event: PlaybackEvent) {
  if (event.type === "window") {
    publish({ lateShare: event.lateShare, side: event.side });
  } else if (event.type === "downscale") {
    publish({ side: event.side, downscales: stats.downscales + 1 });
  } else if (event.type === "retry") {
    publish({ retries: stats.retries + 1 });
  } else {
    publish({ failures: stats.failures + 1 });
  }
}

export const recordProxyUse = (proxy: boolean) => publish({ proxy });

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const usePlaybackStats = () =>
  useSyncExternalStore(subscribe, () => stats);
