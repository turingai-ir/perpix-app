import type { DesignObject } from "../objects/registry";
import type { DesignDocument } from "./document";
import { copyCaptions, subjectOf } from "./caption-link";
import { clipMediaAt, speedOf } from "./skips";
import { MAX_DURATION, endOf, roundTime, TIME_STEP } from "./timeline";

/**
 * A plain copy of an object. The history hands recipes a proxy that `structuredClone` cannot copy; an object
 * is plain data (it is saved as JSON), so going through JSON copies it whole.
 */
const copyOf = (object: DesignObject): DesignObject =>
  JSON.parse(JSON.stringify(object)) as DesignObject;

/** Whether `object`'s clip can be cut at `time`: inside it, with a step left on both sides. */
export const canSplitAt = (object: DesignObject, time: number): boolean => {
  const at = roundTime(time);
  return at >= object.start + TIME_STEP && at <= endOf(object) - TIME_STEP;
};

/**
 * Cuts the clip of `id` in two at `time`: the first part keeps the object, the second is a copy with `newId`,
 * just above it. A video's second part goes on from where the first stopped in its file, and so do its words.
 * The entrance stays with the first part and the exit with the second, so nothing moves at the cut itself.
 */
export const splitObject =
  (clipId: string, time: number, newId: string) => (draft: DesignDocument) => {
    const picked = draft.objects.find((object) => object.id === clipId);
    // A caption is cut with its video, and so is every other caption of that video.
    const object = picked && subjectOf(draft.objects, picked);
    const index = draft.objects.findIndex(({ id }) => id === object?.id);
    if (!object || !canSplitAt(object, time)) return;
    const id = object.id;
    const at = roundTime(time);
    const end = endOf(object);
    const second: DesignObject = {
      ...copyOf(object),
      id: newId,
      start: at,
      duration: roundTime(end - at),
    };
    // What plays from a point in something longer (a video, its words) goes on from where the first part stopped.
    if ("offset" in second && "offset" in object) {
      // A cut point keeps its exact place in a file that has pauses left out or non-1x speed.
      const moment = clipMediaAt(object, at);
      second.offset =
        object.skips?.length || speedOf(object) !== 1
          ? moment
          : roundTime(moment);
    }
    object.duration = roundTime(at - object.start);
    draft.objects.splice(index + 1, 0, second);
    copyCaptions(draft, id, newId, index + 2);
    // Read from the draft again: what was just put in it is only reached through it.
    for (const part of draft.objects) {
      const owner = subjectOf(draft.objects, part).id;
      if (owner === id) delete part.animation.out;
      else if (owner === newId) delete part.animation.in;
    }
  };

/** A copy of `id` with `newId`, just above it, and right after it on the timeline when there is room. */
export const duplicateObject =
  (clipId: string, newId: string) => (draft: DesignDocument) => {
    const picked = draft.objects.find((object) => object.id === clipId);
    const object = picked && subjectOf(draft.objects, picked);
    const index = draft.objects.findIndex(({ id }) => id === object?.id);
    if (!object) return;
    const fitsAfter = endOf(object) + object.duration <= draft.duration;
    draft.objects.splice(index + 1, 0, {
      ...copyOf(object),
      id: newId,
      start: fitsAfter ? endOf(object) : object.start,
    });
    copyCaptions(draft, object.id, newId, index + 2);
  };

/** Puts `id` at layer `layer` (0 is the bottom), the others keeping their order. */
export const moveToLayer =
  (id: string, layer: number, placed?: DesignObject) =>
  (draft: DesignDocument) => {
    const index = draft.objects.findIndex((object) => object.id === id);
    if (index < 0) return;
    const [object] = draft.objects.splice(index, 1);
    const to = Math.min(Math.max(layer, 0), draft.objects.length);
    // A clip dragged to another row and along the time lands in one step, undone as one.
    draft.objects.splice(to, 0, placed ?? object!);
    // Carried past the design's end on its way, the clip makes the design long enough to hold it.
    const end = endOf(placed ?? object!);
    if (end > draft.duration) draft.duration = Math.min(MAX_DURATION, end);
  };
