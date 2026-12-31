import type { DesignObject } from "../objects/registry";
import { withTiming } from "../objects/registry";
import type { DesignDocument } from "./document";
import { canSplitAt } from "./clip-edits";
import { placeRippled } from "./ripple";
import {
  MAX_DURATION,
  MIN_DURATION,
  endOf,
  resizeClipEnd,
  resizeClipStart,
  roundTime,
} from "./timeline";

/** How close two times are to count as the same: half of the timeline's own step. */
const SAME = 0.05;

/**
 * Removes the clip `id`. A video cut out from between others leaves no hole: what starts after it moves up, as in
 * other video editors. Where another video plays at the same time there is no hole to close, and nothing moves.
 */
export const removeClosingGap = (id: string) => (draft: DesignDocument) => {
  const index = draft.objects.findIndex((object) => object.id === id);
  const removed = draft.objects[index];
  if (!removed) return;
  const { start, duration, kind } = removed;
  const end = endOf(removed);
  const contentEnd = Math.max(...draft.objects.map(endOf));
  draft.objects.splice(index, 1);
  const videos = draft.objects.filter((object) => object.kind === "video");
  const overlapped = videos.some(
    (video) => video.start < end - SAME && endOf(video) > start + SAME,
  );
  const followed = videos.some((video) => video.start >= end - SAME);
  if (kind !== "video" || overlapped || !followed) return;
  for (const object of draft.objects) {
    if (object.start >= end - SAME) {
      object.start = roundTime(object.start - duration);
    }
  }
  // A design that ended where its last clip did keeps ending there.
  if (Math.abs(draft.duration - contentEnd) < SAME) {
    draft.duration = roundTime(
      Math.min(
        Math.max(MIN_DURATION, ...draft.objects.map(endOf)),
        MAX_DURATION,
      ),
    );
  }
};

/** Whether what is cut off a clip pulls the clips after it along: only the videos follow one another. */
const pulls = (object: DesignObject) => object.kind === "video";

/** The clip without what comes before `time`. A video goes on from the same place, so the cut leaves no hole. */
export const trimBefore =
  (object: DesignObject, time: number) => (draft: DesignDocument) => {
    if (!canSplitAt(object, time)) return;
    const trimmed = withTiming(object, resizeClipStart(object, time));
    placeRippled(
      pulls(object) ? { ...trimmed, start: object.start } : trimmed,
      pulls(object),
    )(draft);
  };

/** The clip without what comes after `time`. */
export const trimAfter =
  (object: DesignObject, time: number) => (draft: DesignDocument) => {
    if (!canSplitAt(object, time)) return;
    const trimmed = withTiming(
      object,
      resizeClipEnd(object, time, MAX_DURATION),
    );
    placeRippled(trimmed, pulls(object))(draft);
  };
