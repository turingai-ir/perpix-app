import { describe, expect, it } from "vite-plus/test";
import type { MatteTrack } from "../matte/matte-track";
import { pageSubject } from "./page-subject";

const W = 100;
const H = 10;

/** A track of `count` masks at 10 fps whose subject covers `[left, right)` of the width, as given per mask. */
const trackOf = (stands: Array<[number, number] | null>): MatteTrack => {
  const data = new Uint8Array(W * H * stands.length);
  stands.forEach((stand, index) => {
    if (!stand) return;
    for (let y = 0; y < H; y++)
      for (let x = stand[0]; x < stand[1]; x++)
        data[index * W * H + y * W + x] = 255;
  });
  return { fps: 10, width: W, height: H, count: stands.length, data };
};

describe("pageSubject", () => {
  it("is the strip a steady subject covers", () => {
    const span = pageSubject(trackOf(Array(20).fill([30, 60])), 0, 1.5, 0, 1);
    expect(span!.left).toBeCloseTo(0.3, 1);
    expect(span!.right).toBeCloseTo(0.6, 1);
  });

  it("covers every place a slightly swaying subject stood", () => {
    const stands: Array<[number, number]> = Array.from(
      { length: 20 },
      (_, i) => [30 + (i % 2) * 6, 60 + (i % 2) * 6],
    );
    const span = pageSubject(trackOf(stands), 0, 1.5, 0, 1)!;
    expect(span.left).toBeLessThanOrEqual(0.31);
    expect(span.right).toBeGreaterThanOrEqual(0.65);
  });

  it("is null when the subject walks across the frame", () => {
    const stands: Array<[number, number]> = Array.from(
      { length: 20 },
      (_, i) => [Math.min(i * 4, 70), Math.min(i * 4 + 25, 100)],
    );
    expect(pageSubject(trackOf(stands), 0, 1.5, 0, 1)).toBeNull();
  });

  it("is null when the subject is missing for much of the page", () => {
    const stands = Array.from({ length: 20 }, (_, i) =>
      i < 5 ? ([30, 60] as [number, number]) : null,
    );
    expect(pageSubject(trackOf(stands), 0, 1.9, 0, 1)).toBeNull();
  });
});
