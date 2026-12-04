import { gsap } from "gsap";

import type { BaseObject } from "../../objects/base";
import type { Effect } from "./animation";

/** How far an animation has moved an object from where it rests. */
export interface Pose {
  dx: number;
  dy: number;
  scale: number;
  opacity: number;
}

export const REST_POSE: Pose = Object.freeze({
  dx: 0,
  dy: 0,
  scale: 1,
  opacity: 1,
});

type Animated = Pick<
  BaseObject,
  "start" | "duration" | "width" | "height" | "animation"
>;

export const hasAnimation = (object: Pick<BaseObject, "animation">): boolean =>
  object.animation.in !== undefined || object.animation.out !== undefined;

/** The names a document stores, in gsap's words. gsap's `power2` is the cubic curve. */
const EASES = {
  linear: gsap.parseEase("none"),
  easeOut: gsap.parseEase("power2.out"),
  easeInOut: gsap.parseEase("power2.inOut"),
} as const;

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);

/** Applies one side of the animation, `progress` being 1 when it is done. `direction` is +1 in, -1 out. */
function applySide(
  pose: Pose,
  object: Animated,
  effect: Effect,
  progress: number,
  direction: 1 | -1,
): void {
  const hidden = 1 - progress;
  pose.opacity *= progress;
  switch (effect.preset) {
    case "slideUp":
      pose.dy += direction * hidden * object.height;
      break;
    case "slideDown":
      pose.dy -= direction * hidden * object.height;
      break;
    case "slideLeft":
      pose.dx += direction * hidden * object.width;
      break;
    case "slideRight":
      pose.dx -= direction * hidden * object.width;
      break;
    case "zoom":
      pose.scale *= 0.5 + 0.5 * progress;
      break;
    case "fade":
      break;
  }
}

/**
 * Where the object is in its animation at `time` (seconds from the start of the design). A closed formula, so it
 * can be asked about any moment in any order. An object at rest gets `REST_POSE` itself, with nothing made.
 */
export function poseAt(object: Animated, time: number): Pose {
  const { in: effectIn, out: effectOut } = object.animation;
  if (!effectIn && !effectOut) return REST_POSE;
  const entering = effectIn
    ? EASES[effectIn.ease](clamp01((time - object.start) / effectIn.duration))
    : 1;
  const leaving = effectOut
    ? EASES[effectOut.ease](
        clamp01((object.start + object.duration - time) / effectOut.duration),
      )
    : 1;
  if (entering === 1 && leaving === 1) return REST_POSE;
  const pose: Pose = { dx: 0, dy: 0, scale: 1, opacity: 1 };
  if (effectIn && entering < 1) applySide(pose, object, effectIn, entering, 1);
  if (effectOut && leaving < 1) applySide(pose, object, effectOut, leaving, -1);
  return pose;
}
