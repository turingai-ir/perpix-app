import type { DesignObject } from "../../objects/registry";
import { isLinked } from "../caption-link";
import { clipMediaAt } from "../skips";
import { REST_POSE, poseAt, type Pose } from "./pose";

/** How much closer every other stretch of a video with `punch` is drawn. */
const PUNCH = 1.08;

/** The extra size a video is drawn at for softening its cuts: the stretches between cuts take turns. */
export function punchScaleAt(object: DesignObject, time: number): number {
  if (object.kind !== "video" || !object.punch || !object.skips) return 1;
  const media = clipMediaAt(object, time);
  const cuts = object.skips.filter(
    ([from, to]) => from > object.offset && to <= media + 1e-6,
  ).length;
  return cuts % 2 === 1 ? PUNCH : 1;
}

/**
 * The pose an object is drawn with at `time`. A caption that follows a video is part of its picture: it slides,
 * grows and fades with the video, around the video's centre, on top of any animation of its own. The editor and
 * the export both ask here, so they cannot differ.
 */
export function shownPoseAt(
  object: DesignObject,
  objects: readonly DesignObject[],
  time: number,
): Pose {
  const own = poseAt(object, time);
  const punch = punchScaleAt(object, time);
  // Only the picture comes closer: a caption follows the video's animation, not this.
  if (punch !== 1) return { ...own, scale: own.scale * punch };
  if (!isLinked(object)) return own;
  const video = objects.find((other) => other.id === object.videoId);
  const lead = video ? poseAt(video, time) : REST_POSE;
  if (!video || lead === REST_POSE) return own;
  const fromCentreX = object.x + own.dx - video.x;
  const fromCentreY = object.y + own.dy - video.y;
  return {
    dx: own.dx + lead.dx + fromCentreX * (lead.scale - 1),
    dy: own.dy + lead.dy + fromCentreY * (lead.scale - 1),
    scale: own.scale * lead.scale,
    opacity: own.opacity * lead.opacity,
  };
}
