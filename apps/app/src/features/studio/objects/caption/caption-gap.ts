import type { PageGap } from "@perpix/caption-renderer";

/**
 * The strip each caption keeps clear for the subject it stands behind, by object id, in the caption's own pixels.
 * Whoever drives the time works it out before the design is painted and the painter only reads it, like
 * `video-mattes`. It has no DOM, so a worker can use it.
 */
const gaps = new Map<string, PageGap | null>();

export const captionGapOf = (id: string): PageGap | null =>
  gaps.get(id) ?? null;

/** Returns whether the gap is another one than before, which is a reason to draw the caption again. */
export const setCaptionGap = (id: string, gap: PageGap | null): boolean => {
  const was = gaps.get(id) ?? null;
  const same =
    was === gap ||
    (was !== null &&
      gap !== null &&
      was.x === gap.x &&
      was.width === gap.width);
  if (same) return false;
  if (gap) gaps.set(id, gap);
  else gaps.delete(id);
  return true;
};
