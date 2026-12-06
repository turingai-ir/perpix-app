import { expect, test } from "@playwright/test";

import { snapBounds, type Bounds } from "../model/snapping";

const TARGETS = 500;
const MOVES = 2000;
const canvas = { width: 1080, height: 1920 };

// A fixed sequence, so every run measures the same work.
const random = (() => {
  let seed = 42;
  return () => {
    seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648;
    return seed / 2_147_483_648;
  };
})();

const box = (): Bounds => {
  const left = random() * canvas.width;
  const top = random() * canvas.height;
  return {
    left,
    top,
    right: left + 20 + random() * 200,
    bottom: top + 20 + random() * 200,
  };
};

const percentile = (values: number[], p: number) =>
  [...values].sort((a, b) => a - b)[Math.floor((values.length - 1) * p)];

/**
 * Whether snapping needs a spatial index (P5-04): each drag move against 500 objects. No pass or fail on speed
 * beyond a loose ceiling; the number is what decides, and it is printed.
 */
test("snapping a move against 500 objects", () => {
  const others = Array.from({ length: TARGETS }, box);
  const times: number[] = [];
  for (let move = 0; move < MOVES; move += 1) {
    const moving = box();
    const started = performance.now();
    snapBounds(moving, others, canvas, 8);
    times.push(performance.now() - started);
  }
  const p95 = percentile(times, 0.95);
  console.log(
    `snap: ${TARGETS} targets, p50 ${percentile(times, 0.5).toFixed(3)}ms, p95 ${p95.toFixed(3)}ms, max ${Math.max(...times).toFixed(3)}ms`,
  );
  expect(p95).toBeLessThan(16);
});
