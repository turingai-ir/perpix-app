import type { DesignObject } from "../objects/registry";
import type { DesignDocument } from "./document";
import {
  MAX_DURATION,
  MIN_DURATION,
  endOf,
  fitClip,
  roundTime,
} from "./timeline";

/** How close two times are to count as the same: the timeline's own step is a tenth of a second. */
const SAME = 0.05;

export interface Rippled {
  /** The new start of every other clip that moves along. */
  starts: Record<string, number>;
  /** How long the design is after the change. */
  duration: number;
}

/**
 * A clip changed to `resized`, the way a video editor does it. With `ripple`, a clip made longer or shorter at its
 * end carries every clip that starts at or after its old end along by as much, so the clips after it stay where
 * they were against it. A design that ended where its last clip did keeps ending there; any design grows to hold
 * a clip pulled past its end, up to the longest a design can be.
 */
export function rippleOf(
  objects: readonly DesignObject[],
  duration: number,
  resized: DesignObject,
  ripple: boolean,
): Rippled {
  const before = objects.find(({ id }) => id === resized.id);
  const starts: Record<string, number> = {};
  if (!before) return { starts, duration };
  const oldEnd = endOf(before);
  const delta = roundTime(endOf(resized) - oldEnd);
  if (ripple && delta !== 0) {
    for (const other of objects) {
      if (other.id !== resized.id && other.start >= oldEnd - SAME) {
        starts[other.id] = roundTime(Math.max(0, other.start + delta));
      }
    }
  }
  const ends = objects.map((object) => {
    if (object.id === resized.id) return endOf(resized);
    return (starts[object.id] ?? object.start) + object.duration;
  });
  const contentEnd = Math.max(0, ...objects.map(endOf));
  const nextEnd = Math.max(0, ...ends);
  const fitted = Math.abs(duration - contentEnd) < SAME;
  const wanted = fitted && ripple ? nextEnd : Math.max(duration, nextEnd);
  return {
    starts,
    duration: roundTime(
      Math.min(Math.max(wanted, MIN_DURATION), MAX_DURATION),
    ),
  };
}

/** The recipe for {@link rippleOf}: the clip, the clips after it and the design's length, in one step to undo. */
export const placeRippled =
  (resized: DesignObject, ripple: boolean) => (draft: DesignDocument) => {
    const index = draft.objects.findIndex(({ id }) => id === resized.id);
    if (index < 0) return;
    const { starts, duration } = rippleOf(
      draft.objects,
      draft.duration,
      resized,
      ripple,
    );
    draft.objects[index] = resized;
    if (duration !== draft.duration) draft.duration = duration;
    for (const object of draft.objects) {
      const start = starts[object.id];
      if (start !== undefined) object.start = start;
      // Carried past the longest a design can be, a clip is shortened to fit, as when the design is made shorter.
      if (endOf(object) > duration) {
        const timing = fitClip(object, duration);
        object.start = timing.start;
        object.duration = timing.duration;
      }
    }
  };
