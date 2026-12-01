import type { BaseObject } from "../objects/base";

/** The length of a new design, in seconds. */
export const DEFAULT_DURATION = 5;
export const MIN_DURATION = 1;
export const MAX_DURATION = 60;
/** The shortest a clip can be, so it can always be picked up. */
export const MIN_CLIP = 0.5;
/** How long a new object is on the canvas, if there is room. */
export const DEFAULT_CLIP = 3;

/** When an object is on the canvas: from `start` for `duration`, in seconds. */
export type Timing = Pick<BaseObject, "start" | "duration">;

export const endOf = ({ start, duration }: Timing): number => start + duration;

/**
 * Whether an object is on the canvas at `time`. A clip covers its start up to, not including, its end; the very
 * last instant of the design belongs to the clips that run to the end of it.
 */
export const isVisibleAt = (
  timing: Timing,
  time: number,
  total: number,
): boolean =>
  time >= timing.start &&
  (time < endOf(timing) || (endOf(timing) >= total && time <= total));

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

/** The timing of an object that is added when the playhead is at `time`. */
export const timingAt = (time: number, total: number): Timing => {
  const start = clamp(time, 0, Math.max(0, total - MIN_CLIP));
  return { start, duration: Math.min(DEFAULT_CLIP, total - start) };
};

/** The clip moved to start at `start`, kept within the design. */
export const moveClip = (
  timing: Timing,
  start: number,
  total: number,
): Timing => ({
  start: clamp(start, 0, Math.max(0, total - timing.duration)),
  duration: timing.duration,
});

/** The clip with its start dragged to `start`; its end stays where it was. */
export const resizeClipStart = (timing: Timing, start: number): Timing => {
  const end = endOf(timing);
  const next = clamp(start, 0, end - MIN_CLIP);
  return { start: next, duration: end - next };
};

/** The clip with its end dragged to `end`; its start stays where it was. */
export const resizeClipEnd = (
  timing: Timing,
  end: number,
  total: number,
): Timing => ({
  start: timing.start,
  duration: clamp(end, timing.start + MIN_CLIP, total) - timing.start,
});

/** A clip fitted into a design of `total` seconds, after the design was made shorter. */
export const fitClip = (timing: Timing, total: number): Timing => {
  const start = Math.min(timing.start, Math.max(0, total - MIN_CLIP));
  return {
    start,
    duration: Math.max(MIN_CLIP, Math.min(endOf(timing), total) - start),
  };
};

/**
 * `time` moved onto the closest of `lines` if one is within `threshold`, else left alone. The lines are the
 * edges of the other clips, the playhead, and the start and end of the design.
 */
export const snapTime = (
  time: number,
  lines: readonly number[],
  threshold: number,
): number => {
  let best = time;
  let distance = threshold;
  for (const line of lines) {
    const gap = Math.abs(line - time);
    if (gap <= distance) {
      best = line;
      distance = gap;
    }
  }
  return best;
};

/** `3.2` as `0:03.2`. */
export const formatTime = (seconds: number): string => {
  const tenths = Math.round(Math.max(0, seconds) * 10);
  const whole = Math.floor(tenths / 10);
  const minutes = Math.floor(whole / 60);
  const rest = String(whole % 60).padStart(2, "0");
  return `${minutes}:${rest}.${tenths % 10}`;
};
