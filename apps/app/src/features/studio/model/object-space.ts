import type { DesignObject } from "../objects/registry";
import { REST_POSE, poseAt } from "./animation/pose";
import { isLinked } from "./caption-link";

type Point = [number, number];

/** A caption moves with its video, so between the two the video's own animation changes nothing. */
const moveTogether = (a: DesignObject, b: DesignObject) =>
  isLinked(a) && a.videoId === b.id;

/**
 * A function that takes a point in the pixels of object `from` (its own top-left is 0, 0) to the same place in
 * the pixels of object `to`, as both are placed and posed at `time`.
 */
export function objectSpaceMap(
  from: DesignObject,
  to: DesignObject,
  time: number,
): (x: number, y: number) => Point {
  const a = moveTogether(to, from) ? REST_POSE : poseAt(from, time);
  const b = moveTogether(from, to) ? REST_POSE : poseAt(to, time);
  const fromAngle = (from.rotation * Math.PI) / 180;
  const toAngle = (-to.rotation * Math.PI) / 180;
  return (x, y) => {
    const ox = (x - from.width / 2) * a.scale;
    const oy = (y - from.height / 2) * a.scale;
    const wx =
      from.x + a.dx + ox * Math.cos(fromAngle) - oy * Math.sin(fromAngle);
    const wy =
      from.y + a.dy + ox * Math.sin(fromAngle) + oy * Math.cos(fromAngle);
    const rx = wx - (to.x + b.dx);
    const ry = wy - (to.y + b.dy);
    return [
      (rx * Math.cos(toAngle) - ry * Math.sin(toAngle)) / b.scale +
        to.width / 2,
      (rx * Math.sin(toAngle) + ry * Math.cos(toAngle)) / b.scale +
        to.height / 2,
    ];
  };
}
