import { describe, expect, it } from "vite-plus/test";

import { DelayTrimmer } from "./denoise-trim";

const ramp = (from: number, length: number) =>
  Float32Array.from({ length }, (_, index) => from + index);

describe("DelayTrimmer", () => {
  it("drops the delay across chunks and keeps the rest in order", () => {
    const trimmer = new DelayTrimmer(10, 4);
    expect([...trimmer.trim(ramp(0, 3))]).toEqual([]);
    expect([...trimmer.trim(ramp(3, 4))]).toEqual([4, 5, 6]);
    expect([...trimmer.trim(ramp(7, 5))]).toEqual([7, 8, 9, 10, 11]);
  });

  it("keeps no more than the sound that went in", () => {
    const trimmer = new DelayTrimmer(5, 2);
    expect([...trimmer.trim(ramp(0, 20))]).toEqual([2, 3, 4, 5, 6]);
    expect(trimmer.trim(ramp(20, 5)).length).toBe(0);
  });
});
