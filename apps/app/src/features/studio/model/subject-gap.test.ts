import { describe, expect, it } from "vite-plus/test";

import { gapOfSpan } from "./caption-gaps";
import { objectSpaceMap } from "./object-space";
import type { DesignObject } from "../objects/registry";
import { GAP_KEEP, newGapState, stepGap, subjectSpan } from "./subject-gap";

const columns = (n: number, runs: Array<[number, number]>) => {
  const out = Array.from({ length: n }, () => 0);
  for (const [from, to] of runs) for (let i = from; i < to; i++) out[i] = 1;
  return out;
};

describe("subjectSpan", () => {
  it("is the stretch the subject covers", () => {
    expect(subjectSpan(columns(100, [[30, 60]]))).toEqual({
      left: 0.3,
      right: 0.6,
    });
  });
  it("is null with no subject, or one that is too small", () => {
    expect(subjectSpan(columns(100, []))).toBeNull();
    expect(subjectSpan(columns(100, [[40, 45]]))).toBeNull();
    expect(subjectSpan([])).toBeNull();
  });
  it("leaves out a speck away from the subject", () => {
    expect(
      subjectSpan(
        columns(100, [
          [10, 12],
          [40, 70],
        ]),
      ),
    ).toEqual({
      left: 0.4,
      right: 0.7,
    });
  });
  it("spans two people", () => {
    expect(
      subjectSpan(
        columns(100, [
          [10, 30],
          [60, 80],
        ]),
      ),
    ).toEqual({
      left: 0.1,
      right: 0.8,
    });
  });
});

describe("stepGap", () => {
  const gap = (x: number, width = 200) => ({ x, width });

  it("takes the first gap as it is, on a grid", () => {
    expect(stepGap(newGapState(), gap(501), 0, 1)).toEqual({
      x: 502,
      width: 200,
    });
  });
  it("follows a moving subject smoothly rather than at once", () => {
    const state = newGapState();
    stepGap(state, gap(400), 0, 1);
    const next = stepGap(state, gap(600), 0, 1 + 1 / 30);
    expect(next!.x).toBeGreaterThan(400);
    expect(next!.x).toBeLessThan(600);
  });
  it("only widens within a page, and starts over on the next one", () => {
    const state = newGapState();
    stepGap(state, gap(400), 0, 1);
    for (let i = 1; i <= 30; i++) stepGap(state, gap(600), 0, 1 + i / 30);
    const wide = stepGap(state, gap(600), 0, 2.1)!;
    expect(wide.x - wide.width / 2).toBeLessThanOrEqual(300);
    for (let i = 1; i <= 30; i++) stepGap(state, gap(400), 0, 2.1 + i / 30);
    const back = stepGap(state, gap(400), 0, 3.2)!;
    expect(back.width).toBeGreaterThanOrEqual(wide.width);
    expect(stepGap(state, gap(400), 1, 3.3)).toEqual({ x: 400, width: 200 });
  });
  it("does not change when asked again for the same time", () => {
    const state = newGapState();
    stepGap(state, gap(400), 0, 1);
    const a = stepGap(state, gap(600), 0, 1.03);
    expect(stepGap(state, gap(600), 0, 1.03)).toEqual(a);
  });
  it("jumps on a new page or a seek", () => {
    const state = newGapState();
    stepGap(state, gap(400), 0, 1);
    expect(stepGap(state, gap(600), 1, 1.03)).toEqual(gap(600));
    expect(stepGap(state, gap(300), 1, 9)).toEqual(gap(300));
  });
  it("keeps the gap for a moment when the subject is lost, then drops it", () => {
    const state = newGapState();
    stepGap(state, gap(400), 0, 1);
    expect(stepGap(state, null, 0, 1.1)).toEqual(gap(400));
    expect(stepGap(state, null, 0, 1 + GAP_KEEP + 0.1)).toBeNull();
  });
});

const place = (id: string, x: number, width: number) =>
  ({
    id,
    kind: "video",
    x,
    y: 500,
    width,
    height: 400,
    rotation: 0,
    start: 0,
    duration: 10,
    opacity: 1,
    animation: {},
  }) as unknown as DesignObject;

describe("gapOfSpan", () => {
  const caption = place("c", 540, 1080);
  const video = place("v", 540, 540);
  const toCaption = objectSpaceMap(video, caption, 1);

  it("maps the subject's edges from the video onto the caption, with a margin", () => {
    // The video's x 0..540 shows at 270..810 in the caption.
    const gap = gapOfSpan(
      { left: 0.25, right: 0.75 },
      video,
      200,
      toCaption,
      1080,
    );
    expect(gap!.x).toBeCloseTo(540);
    expect(gap!.width).toBeCloseTo(270 + 20);
  });
  it("is null when the subject takes nearly the whole width, or is out of the frame", () => {
    expect(
      gapOfSpan(
        { left: 0, right: 1 },
        place("v", 540, 1080),
        200,
        objectSpaceMap(place("v", 540, 1080), caption, 1),
        1080,
      ),
    ).toBeNull();
    expect(
      gapOfSpan(
        { left: 0.1, right: 0.2 },
        place("v", 5000, 540),
        200,
        objectSpaceMap(place("v", 5000, 540), caption, 1),
        1080,
      ),
    ).toBeNull();
  });
});
