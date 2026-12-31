import { toPersianDigits } from "@/shared/utils/persian-format";
import type { BaseObject } from "../objects/base";

/** The length of a new design, in seconds. */
export const DEFAULT_DURATION = 5;
export const MIN_DURATION = 1;
/** Ten minutes: room for a video the user brings, which sets how long the design is. */
export const MAX_DURATION = 600;
/** Times are kept to a tenth of a second, which is as fine as the timeline lets anyone place anything. */
export const TIME_STEP = 0.1;
/** The shortest a clip can be: one step. */
const MIN_CLIP = TIME_STEP;

/** `time` to the nearest tenth of a second, without the float noise that `0.1 * 3` brings. */
export const roundTime = (time: number): number =>
  Math.round(time / TIME_STEP) / (1 / TIME_STEP);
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

/** Every time at which some clip appears or disappears, in order, with the end of the design. */
export const boundariesOf = (
  timings: readonly Timing[],
  total: number,
): number[] =>
  [...new Set([total, ...timings.flatMap((t) => [t.start, endOf(t)])])].sort(
    (a, b) => a - b,
  );

/**
 * Which stretch between `boundaries` `time` is in. What is visible is the same everywhere in a stretch, so while
 * playing the canvas has work to do only when this number changes, not on every frame.
 */
export const bandAt = (boundaries: readonly number[], time: number): number => {
  let low = 0;
  let high = boundaries.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (boundaries[middle]! <= time) low = middle + 1;
    else high = middle;
  }
  return low;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

/** The timing of an object that is added when the playhead is at `time`. */
export const timingAt = (time: number, total: number): Timing => {
  const start = roundTime(clamp(time, 0, Math.max(0, total - MIN_CLIP)));
  return { start, duration: roundTime(Math.min(DEFAULT_CLIP, total - start)) };
};

/** The clip moved to start at `start`, kept within the design. */
export const moveClip = (
  timing: Timing,
  start: number,
  total: number,
): Timing => ({
  start: roundTime(clamp(start, 0, Math.max(0, total - timing.duration))),
  duration: timing.duration,
});

/** The clip with its start dragged to `start`; its end stays where it was. */
export const resizeClipStart = (timing: Timing, start: number): Timing => {
  const end = endOf(timing);
  const next = roundTime(clamp(start, 0, end - MIN_CLIP));
  return { start: next, duration: roundTime(end - next) };
};

/** The clip with its end dragged to `end`; its start stays where it was. */
export const resizeClipEnd = (
  timing: Timing,
  end: number,
  total: number,
): Timing => ({
  start: timing.start,
  duration: roundTime(
    clamp(roundTime(end), timing.start + MIN_CLIP, total) - timing.start,
  ),
});

/** A clip fitted into a design of `total` seconds, after the design was made shorter. */
export const fitClip = (timing: Timing, total: number): Timing => {
  const start = Math.min(timing.start, Math.max(0, total - MIN_CLIP));
  return {
    start,
    duration: roundTime(
      Math.max(MIN_CLIP, Math.min(endOf(timing), total) - start),
    ),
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
  return roundTime(best);
};

/**
 * Where a clip dragged to start at `start` lands: its start or its end locks onto the closest of `lines` within
 * `threshold` (whichever edge is nearer one), and that line is returned so it can be shown. With no line near, the
 * clip lands where it is, to a tenth of a second.
 */
export const snapClip = (
  start: number,
  duration: number,
  lines: readonly number[],
  threshold: number,
): { start: number; line: number | null } => {
  const nearest = (time: number) => {
    let found: number | null = null;
    let distance = threshold;
    for (const line of lines) {
      const gap = Math.abs(line - time);
      if (gap <= distance) {
        found = line;
        distance = gap;
      }
    }
    return found;
  };
  const byStart = nearest(start);
  const byEnd = nearest(start + duration);
  const gapStart = byStart === null ? Infinity : Math.abs(byStart - start);
  const gapEnd =
    byEnd === null ? Infinity : Math.abs(byEnd - (start + duration));
  if (byStart === null && byEnd === null) {
    return { start: roundTime(start), line: null };
  }
  return gapStart <= gapEnd
    ? { start: roundTime(byStart!), line: byStart }
    : { start: roundTime(byEnd! - duration), line: byEnd };
};

/**
 * How long the design is drawn while a clip is carried to `end`, past the design's `base` length: it grows in
 * steps of `step` seconds, up to `max`, or is null while the clip is inside. Growing at every move would draw
 * the whole timeline again for each one; the design's real length is set when the clip is let go.
 */
export const steppedTotal = (
  base: number,
  end: number,
  step: number,
  max: number,
): number | null =>
  end <= base
    ? null
    : Math.min(max, base + Math.ceil((end - base) / step) * step);

/** `3.2` as `۰:۰۳.۲`: a dot, as the Persian decimal sign looks like the slash between two times. */
export const formatTime = (seconds: number): string => {
  const tenths = Math.round(Math.max(0, seconds) * 10);
  const whole = Math.floor(tenths / 10);
  const minutes = Math.floor(whole / 60);
  const rest = String(whole % 60).padStart(2, "0");
  return toPersianDigits(`${minutes}:${rest}.${tenths % 10}`);
};
