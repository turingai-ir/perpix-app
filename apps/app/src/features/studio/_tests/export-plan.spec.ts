import { expect, test } from "@playwright/test";

import { frameTime, planExport } from "../model/export-plan";

test("a plan has a frame for every tick of the clip at the design's fps", () => {
  const plan = planExport({ width: 1080, height: 1350, duration: 5 });
  expect(plan).toMatchObject({
    frames: 150,
    fps: 30,
    width: 1080,
    height: 1350,
  });
  expect(
    planExport({ width: 1080, height: 1350, duration: 5 }, 60).frames,
  ).toBe(300);
  expect(frameTime(30, plan)).toBe(1);
});

test("odd sizes are rounded to even and big ones are scaled down", () => {
  const odd = planExport({ width: 1081, height: 1351, duration: 1 });
  expect([odd.width, odd.height]).toEqual([1080, 1350]);
  const big = planExport({ width: 4000, height: 3000, duration: 1 }, 30, 1920);
  expect([big.width, big.height]).toEqual([1920, 1440]);
  expect(big.scale).toBeCloseTo(0.48);
});
