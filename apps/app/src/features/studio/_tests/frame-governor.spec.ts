import { expect, test } from "@playwright/test";

import { FrameGovernor } from "../model/frame-governor";

const feed = (governor: FrameGovernor, lateness: number, count: number) => {
  let verdict = "hold";
  for (let i = 0; i < count; i++) verdict = governor.record(lateness);
  return verdict;
};

test("frames shown on time keep the size", () => {
  expect(feed(new FrameGovernor(), 0.01, 120)).toBe("hold");
});

test("a window with many late frames asks for a smaller size", () => {
  expect(feed(new FrameGovernor(), 0.2, 60)).toBe("downscale");
});

test("nothing is decided before a window is full", () => {
  expect(feed(new FrameGovernor(), 0.2, 59)).toBe("hold");
});

test("after a verdict the next window starts empty", () => {
  const governor = new FrameGovernor();
  feed(governor, 0.2, 60);
  expect(feed(governor, 0.2, 59)).toBe("hold");
});

test("the share of late frames of the last window can be read", () => {
  const governor = new FrameGovernor();
  for (let i = 0; i < 60; i++) governor.record(i < 15 ? 0.2 : 0.01);
  expect(governor.lastShare).toBe(0.25);
});
