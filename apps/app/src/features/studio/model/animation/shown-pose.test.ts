import { describe, expect, it } from "vite-plus/test";

import type { DesignObject } from "../../objects/registry";
import { objectSpaceMap } from "../object-space";
import type { Animation } from "./animation";
import { REST_POSE, poseAt } from "./pose";
import { shownPoseAt } from "./shown-pose";

const object = (patch: Record<string, unknown>) =>
  ({
    x: 500,
    y: 1000,
    width: 1000,
    height: 2000,
    rotation: 0,
    start: 0,
    duration: 8,
    animation: {},
    ...patch,
  }) as unknown as DesignObject;

const linear = (preset: string) =>
  ({ preset, duration: 1, ease: "linear" }) as Animation["in"];

const video = (animation: Animation) =>
  object({ id: "v", kind: "video", y: 600, height: 400, animation });
const caption = (patch = {}) =>
  object({ id: "c", kind: "caption", videoId: "v", ...patch });

/** Where a point `dx`, `dy` from the object's centre is on the canvas at `time`. */
const placeOf = (
  item: DesignObject,
  all: DesignObject[],
  time: number,
  [px, py]: [number, number],
) => {
  const pose = shownPoseAt(item, all, time);
  return [
    item.x + pose.dx + (px - item.x) * pose.scale,
    item.y + pose.dy + (py - item.y) * pose.scale,
  ];
};

describe("a caption that follows a video", () => {
  for (const preset of [
    "fade",
    "slideUp",
    "slideDown",
    "slideLeft",
    "slideRight",
    "zoom",
  ]) {
    for (const end of ["in", "out"] as const) {
      it(`stays on the same spot of the video in ${preset} ${end}`, () => {
        const all = [video({ [end]: linear(preset) }), caption()];
        for (const time of [0, 0.3, 0.9, 4, 7.2, 7.9]) {
          const [v, c] = all as [DesignObject, DesignObject];
          const spot: [number, number] = [320, 760];
          const onCaption = placeOf(c, all, time, spot);
          const onVideo = placeOf(v, all, time, spot);
          expect(onCaption[0]).toBeCloseTo(onVideo[0]!);
          expect(onCaption[1]).toBeCloseTo(onVideo[1]!);
          expect(shownPoseAt(c, all, time).opacity).toBeCloseTo(
            poseAt(v, time).opacity,
          );
        }
      });
    }
  }

  it("keeps its own animation on top of the video's", () => {
    const own = caption({ animation: { in: linear("fade") } });
    const all = [video({ in: linear("fade") }), own];
    expect(shownPoseAt(own, all, 0.5).opacity).toBeCloseTo(0.25);
  });

  it("rests as the same frozen pose once the video rests", () => {
    const all = [video({ in: linear("zoom") }), caption()];
    expect(shownPoseAt(all[1]!, all, 3)).toBe(REST_POSE);
  });

  it("keeps the same place in the video's own pixels all along", () => {
    const [v, c] = [video({ in: linear("slideUp") }), caption()];
    const at = (time: number) => objectSpaceMap(c, v, time)(300, 900);
    expect(at(0.3)).toEqual(at(4));
  });
});

it("other objects do not move with a video", () => {
  const text = object({ id: "t", kind: "text" });
  const free = caption({ videoId: undefined });
  const all = [video({ in: linear("slideUp") }), text, free];
  expect(shownPoseAt(text, all, 0.2)).toBe(REST_POSE);
  expect(shownPoseAt(free, all, 0.2)).toBe(REST_POSE);
});
