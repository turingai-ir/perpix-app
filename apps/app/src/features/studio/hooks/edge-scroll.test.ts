import { expect, test } from "vite-plus/test";

import { edgeStep } from "./edge-scroll";

const view = { left: 0, right: 300 };

test("away from the edges nothing scrolls", () => {
  expect(edgeStep(150, 100, view)).toBe(0);
});

test("carried to an edge it scrolls that way, faster the nearer it gets", () => {
  expect(edgeStep(280, 100, view)).toBeCloseTo(5);
  expect(edgeStep(320, 100, view)).toBe(10);
  expect(edgeStep(0, 100, view)).toBe(-10);
});

test("picked up at an edge and carried inwards it does not scroll", () => {
  expect(edgeStep(285, 295, view)).toBe(0);
  expect(edgeStep(20, 5, view)).toBe(0);
  expect(edgeStep(290, 290, view)).toBe(0);
});
