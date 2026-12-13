import { describe, expect, it } from "vite-plus/test";

import { guidedFilter } from "./guided-filter";

const W = 24;
const H = 8;
const EDGE = 12;

/** A picture with a sharp edge at column EDGE. */
const guide = Float32Array.from({ length: W * H }, (_, i) =>
  i % W < EDGE ? 0.1 : 0.9,
);
/** The edge as a model draws it: smeared, and three pixels too far to the left. */
const blurry = Float32Array.from({ length: W * H }, (_, i) => {
  const x = i % W;
  return Math.min(1, Math.max(0, (x - (EDGE - 7)) / 8));
});

/** How many pixels are on the wrong side of the real edge once the mask is cut at a half. */
const wrong = (mask: Float32Array) => {
  let count = 0;
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] >= 0.5 !== i % W >= EDGE) count++;
  }
  return count;
};

describe("guidedFilter", () => {
  it("pulls a misplaced, smeared edge onto the edge of the guide", () => {
    const out = guidedFilter(guide, blurry, W, H, 6, 0.001);
    expect(wrong(blurry)).toBeGreaterThan(0);
    expect(wrong(out)).toBeLessThan(wrong(blurry));
  });

  it("keeps the size and the 0 to 1 range", () => {
    const out = guidedFilter(guide, blurry, W, H, 4, 0.01);
    expect(out.length).toBe(W * H);
    for (const value of out) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(1);
    }
  });

  it("leaves a flat mask over a flat guide as it was", () => {
    const flat = new Float32Array(W * H).fill(0.5);
    const out = guidedFilter(flat, flat, W, H, 3, 0.01);
    for (const value of out) expect(value).toBeCloseTo(0.5, 4);
  });
});
