import { captionBlockBox } from "../objects/caption/caption-painter";
import { behindOf } from "./behind-subject";
import type { DesignObject } from "../objects/registry";
import { trackPending } from "../objects/video/video-tracks";

/** Where the top of the words waits, as a share of the video's height from its top edge. */
const WAIT_TOP = 0.06;

/**
 * How far, in design pixels, a caption standing behind a video's subject is lifted while that video's masks are
 * being made: there is no way yet to keep the words off the subject, so they wait at the top of the picture.
 * Zero once the masks are there, or when the words already sit higher.
 */
export function pendingLift(
  caption: DesignObject,
  objects: readonly DesignObject[],
  time: number,
): number {
  if (caption.kind !== "caption" || !behindOf(caption)) return 0;
  const videoId = behindOf(caption)?.videoId;
  if (!videoId) return 0;
  if (!trackPending(videoId)) return 0;
  const video = objects.find((o) => o.id === videoId);
  const box = captionBlockBox(caption, time);
  if (!video || !box) return 0;
  const top = video.y - video.height / 2 + video.height * WAIT_TOP;
  return Math.max(0, box.y - top);
}
