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
  /** The `<video>` element's average distance from the clock in the last window, in milliseconds. */
  driftMs: number;
  /** The share of frames the `<video>` element dropped in the last window, or null when not counted. */
  dropShare: number | null;
  stalls: number;
  resyncs: number;
  fallbacks: number;
  /** The video previews from the small copy rather than the original. */
  proxy: boolean | null;
  /** Average milliseconds to draw a caption picture, and to draw the canvas's main layer. */
  captionMs: number;
  layerMs: number;
}

const INTERVAL = 500;
const EMPTY: PlaybackStats = {
  fps: 0,
  lateShare: 0,
  side: 0,
  downscales: 0,
  retries: 0,
  failures: 0,
  driftMs: 0,
  dropShare: null,
  stalls: 0,
  resyncs: 0,
  fallbacks: 0,
  proxy: null,
  captionMs: 0,
  layerMs: 0,
};

let stats = EMPTY;
let frames = 0;
let since = 0;
let captionMs = -1;
let layerMs = -1;
let lastPublish = 0;
const SMOOTHING = 0.1;
const listeners = new Set<() => void>();

function publish(next: Partial<PlaybackStats>) {
  stats = { ...stats, ...next };
  listeners.forEach((listener) => listener());
}

/** Whether the page was opened with `?perf`; without it nothing here costs anything. */
export const PERF_WANTED =
  typeof window !== "undefined" &&
  new URLSearchParams(window.location.search).has("perf");

const round1 = (value: number) => Math.round(value * 10) / 10;
const smooth = (average: number, sample: number) =>
  average < 0 ? sample : average + (sample - average) * SMOOTHING;

/** Publishes at most twice a second, whichever of the records asks. */
function publishSoon(now: number) {
  if (now - lastPublish < INTERVAL) return;
  lastPublish = now;
  publish({
    fps: since === 0 ? 0 : Math.round((frames * 1000) / (now - since)),
    captionMs: round1(Math.max(captionMs, 0)),
    layerMs: round1(Math.max(layerMs, 0)),
  });
  frames = 0;
  since = now;
}

/** One video frame reached the canvas: counted, and shown as frames per second. */
export function recordFrame() {
  if (!PERF_WANTED) return;
  const now = performance.now();
  frames++;
  if (since === 0) since = now;
  publishSoon(now);
}

export function recordCaptionRender(ms: number) {
  if (!PERF_WANTED) return;
  captionMs = smooth(captionMs, ms);
  publishSoon(performance.now());
}

export function recordLayerDraw(ms: number) {
  if (!PERF_WANTED) return;
  layerMs = smooth(layerMs, ms);
  publishSoon(performance.now());
}

export function recordStatsEvent(event: PlaybackEvent) {
  if (event.type === "window") {
    publish({ lateShare: event.lateShare, side: event.side });
  } else if (event.type === "downscale") {
    publish({ side: event.side, downscales: stats.downscales + 1 });
  } else if (event.type === "retry") {
    publish({ retries: stats.retries + 1 });
  } else if (event.type === "failed") {
    publish({ failures: stats.failures + 1 });
  } else if (event.type === "sync") {
    publish({
      driftMs: Math.round(event.drift * 1000),
      dropShare: event.dropShare,
    });
  } else if (event.type === "stall") {
    publish({ stalls: stats.stalls + 1 });
  } else if (event.type === "resync") {
    publish({ resyncs: stats.resyncs + 1 });
  } else {
    publish({ fallbacks: stats.fallbacks + 1 });
  }
}

/** The numbers as they are now, outside React. */
export const playbackStatsNow = () => stats;

export const recordProxyUse = (proxy: boolean) => publish({ proxy });

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const usePlaybackStats = () =>
  useSyncExternalStore(subscribe, () => stats);
