import { describe, expect, it } from "vite-plus/test";

import {
  isSpaceLow,
  isStale,
  nextPartNumber,
  scrollAfter,
  totalDuration,
} from "./take-model";

const part = (n: number, duration: number, to: number) => ({
  n,
  duration,
  from: 0,
  to,
});

describe("a take", () => {
  it("adds up its parts and goes on from the last one", () => {
    const parts = [part(1, 2.5, 100), part(3, 4, 240)];
    expect(totalDuration(parts)).toBe(6.5);
    expect(nextPartNumber(parts)).toBe(4);
    expect(scrollAfter(parts)).toBe(240);
    expect(scrollAfter(parts.slice(0, -1))).toBe(100);
    expect(nextPartNumber([])).toBe(1);
    expect(scrollAfter([])).toBe(0);
  });

  it("is let go a day after it was used, and never before that", () => {
    const day = 24 * 60 * 60_000;
    expect(isStale({ used: true, at: 0 }, day + 1)).toBe(true);
    expect(isStale({ used: true, at: 0 }, day - 1)).toBe(false);
    expect(isStale({ used: false, at: 0 }, day * 30)).toBe(false);
  });

  it("warns when there is no room for two more minutes", () => {
    expect(isSpaceLow(100e6, 600)).toBe(true);
    expect(isSpaceLow(400e6, 600)).toBe(false);
    expect(isSpaceLow(20e6, 10)).toBe(false);
  });
});
