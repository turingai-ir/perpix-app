/**
 * Whether a caption or text can stand behind a video's subject. Off for now: the masks cost too much on weak phones
 * and the words do not yet stay off the subject reliably. Objects keep their `behind` field, so turning this on again
 * brings the effect back for designs that had it.
 */
export const BEHIND_SUBJECT_ENABLED = false;

/** What the object stands behind, or undefined while the effect is off. */
export const behindOf = (object: {
  behind?: { videoId: string };
}): { videoId: string } | undefined =>
  BEHIND_SUBJECT_ENABLED ? object.behind : undefined;
