import type { DesignObject } from "../../objects/registry";
import { isLinked } from "../caption-link";
import { REST_POSE, poseAt, type Pose } from "./pose";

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
