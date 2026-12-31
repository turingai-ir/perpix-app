import type { PageGap } from "@perpix/caption-renderer";

/** A stretch of the video's width, as fractions from 0 to 1. */
export interface Span {
  left: number;
  right: number;
}

export interface SpanLimits {
  /** A column belongs to the subject from this much of the mask on. */
  threshold: number;
  /** A subject narrower than this share of the width is not one (a hand, noise): no gap. */
  minWidth: number;
  /** A run of columns narrower than this share of the width is a speck and is left out. */
  minRun: number;
}

export const SPAN_LIMITS: SpanLimits = {
  threshold: 0.5,
  minWidth: 0.08,
  minRun: 0.03,
};

/**
 * Where the subject is across the width, from how much of each column of its mask lies in the caption's band
 * (`columns`, each from 0 to 1): from the first column of the first real run to the end of the last one. Null
 * when there is no subject or it is too small.
 */
export function subjectSpan(
  columns: ArrayLike<number>,
  limits: SpanLimits = SPAN_LIMITS,
): Span | null {
  const count = columns.length;
  if (count === 0) return null;
  let left = -1;
  let right = -1;
  let start = -1;
  const close = (end: number) => {
    if (start < 0) return;
    if ((end - start) / count >= limits.minRun) {
      if (left < 0) left = start;
      right = end;
    }
    start = -1;
  };
  for (let i = 0; i < count; i++) {
    const on = (columns[i] ?? 0) >= limits.threshold;
    if (on && start < 0) start = i;
    if (!on) close(i);
  }
  close(count);
  if (left < 0) return null;
  const span = { left: left / count, right: right / count };
  return span.right - span.left >= limits.minWidth ? span : null;
}

/** How the gap follows the subject: time constant of the smoothing, how long it is kept after the subject is lost, and the grid it snaps to. */
export const GAP_TAU = 0.12;
export const GAP_KEEP = 0.3;
export const GAP_GRID = 2;

export interface GapState {
  page: number;
  time: number;
  seen: number;
  smooth: PageGap | null;
  /** The widest the gap has been on this page: it only grows, so the words settle and stop moving. */
  reach: { left: number; right: number } | null;
}

export const newGapState = (): GapState => ({
  page: -1,
  time: -Infinity,
  seen: -Infinity,
  smooth: null,
  reach: null,
});

const snap = (gap: PageGap): PageGap => ({
  x: Math.round(gap.x / GAP_GRID) * GAP_GRID,
  width: Math.round(gap.width / GAP_GRID) * GAP_GRID,
});

/**
 * The gap to lay the caption out around at `time`, from the gap the matte gives now (`target`, or null for none
 * found). It is smoothed exponentially while time runs forward a little at a time, jumps on a seek or a new page,
 * is kept for a moment when the subject is lost for a frame or two, and is put on a coarse grid. Asking again
 * for the same time changes nothing, so painting twice in a frame is harmless.
 */
export function stepGap(
  state: GapState,
  target: PageGap | null,
  page: number,
  time: number,
): PageGap | null {
  const dt = time - state.time;
  const continuous = page === state.page && dt >= 0 && dt <= 0.5;
  if (target) {
    state.smooth =
      state.smooth && continuous
        ? blend(state.smooth, target, 1 - Math.exp(-dt / GAP_TAU))
        : target;
    state.seen = time;
  } else if (!continuous || time - state.seen > GAP_KEEP) {
    state.smooth = null;
  }
  state.page = page;
  state.time = time;
  if (!state.smooth) {
    state.reach = null;
    return null;
  }
  return snap(widen(state, state.smooth, continuous));
}

/** The gap at least as wide as any it has had on this page, so a subject that sways does not push the words about. */
const widen = (state: GapState, gap: PageGap, continuous: boolean): PageGap => {
  const left = gap.x - gap.width / 2;
  const right = gap.x + gap.width / 2;
  const before = continuous ? state.reach : null;
  const reach = {
    left: before ? Math.min(before.left, left) : left,
    right: before ? Math.max(before.right, right) : right,
  };
  state.reach = reach;
  return { x: (reach.left + reach.right) / 2, width: reach.right - reach.left };
};

const blend = (from: PageGap, to: PageGap, mix: number): PageGap => ({
  x: from.x + (to.x - from.x) * mix,
  width: from.width + (to.width - from.width) * mix,
});
