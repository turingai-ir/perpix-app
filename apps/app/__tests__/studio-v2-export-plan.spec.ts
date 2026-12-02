import { expect, test } from "vite-plus/test";

import {
  frameTime,
  planExport,
} from "../src/features/studio-v2/model/export-plan";

test("a design that fits is exported at its own size, rounded down to even numbers", () => {
  expect(planExport({ width: 1081, height: 607, duration: 5 })).toMatchObject({
    width: 1080,
    height: 606,
    frames: 150,
    fps: 30,
  });
});

test("a large design is scaled down, keeping its proportions, and never scaled up", () => {
  const big = planExport({ width: 4000, height: 2000, duration: 1 });
  expect(big.width).toBe(1920);
  expect(big.height).toBe(960);
  expect(big.scale).toBeCloseTo(0.48);
  expect(planExport({ width: 100, height: 100, duration: 1 }).scale).toBe(1);
});

test("a very short design still has a frame, and frames are one fps apart", () => {
  const plan = planExport({ width: 100, height: 100, duration: 0.01 });
  expect(plan.frames).toBe(1);
  expect(
    frameTime(30, planExport({ width: 10, height: 10, duration: 5 })),
  ).toBe(1);
});
