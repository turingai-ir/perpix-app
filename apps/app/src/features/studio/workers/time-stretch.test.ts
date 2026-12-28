import { describe, expect, it } from "vite-plus/test";

import { WsolaStretcher } from "./time-stretch";

const RATE = 48_000;

function sine(seconds: number, hz: number) {
  const n = Math.round(seconds * RATE);
  const buf = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    buf[i] = 0.5 * Math.sin((2 * Math.PI * hz * i) / RATE);
  }
  return buf;
}

function estimateHz(buf: Float32Array): number {
  let crossings = 0;
  // Ignore edge fade-in/out windows.
  const start = Math.floor(buf.length * 0.15);
  const end = Math.floor(buf.length * 0.85);
  for (let i = start + 1; i < end; i++) {
    if (buf[i - 1]! <= 0 && buf[i]! > 0) crossings += 1;
  }
  return crossings / ((end - start) / RATE);
}

function run(speed: number, inputSeconds: number, hz: number, inRate = RATE) {
  const n = Math.round(inputSeconds * inRate);
  const left = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    left[i] = 0.5 * Math.sin((2 * Math.PI * hz * i) / inRate);
  }
  const stretcher = new WsolaStretcher(speed, inRate, RATE);
  stretcher.pushInput(left, left);
  const maxOut = Math.ceil((inputSeconds / speed + 0.5) * RATE);
  const outL = new Float32Array(maxOut);
  const outR = new Float32Array(maxOut);
  let count = 0;
  while (count < maxOut && stretcher.pullSample(outL, outR, count, false)) {
    count += 1;
  }
  while (count < maxOut && stretcher.pullSample(outL, outR, count, true)) {
    count += 1;
  }
  return { out: outL.subarray(0, count), duration: count / RATE };
}

describe("WsolaStretcher", () => {
  it.each([0.375, 0.5, 0.75, 1.25, 1.5, 2, 2.5])(
    "changes duration by 1/%s while preserving pitch",
    (speed) => {
      const { out, duration } = run(speed, 1.2, 220);
      expect(Math.abs(duration - 1.2 / speed)).toBeLessThan(0.06);
      expect(Math.abs(estimateHz(out) - 220)).toBeLessThan(2);
    },
  );

  it("handles different source and output sample rates (44.1 kHz -> 48 kHz)", () => {
    const { out, duration } = run(1.5, 1.2, 300, 44_100);
    expect(Math.abs(duration - 1.2 / 1.5)).toBeLessThan(0.06);
    expect(Math.abs(estimateHz(out) - 300)).toBeLessThan(2);
  });

  it("maintains clean amplitude without clipping on constant sine input", () => {
    const input = sine(0.8, 260);
    const stretcher = new WsolaStretcher(1.5, RATE, RATE);
    stretcher.pushInput(input, input);
    const outL = new Float32Array(RATE);
    const outR = new Float32Array(RATE);
    let count = 0;
    while (count < RATE && stretcher.pullSample(outL, outR, count, false)) {
      count += 1;
    }
    while (count < RATE && stretcher.pullSample(outL, outR, count, true)) {
      count += 1;
    }
    const peak = Math.max(...outL.subarray(0, count).map(Math.abs));
    expect(peak).toBeGreaterThan(0.35);
    expect(peak).toBeLessThan(0.75);
  });

  it("streams 1024-sample chunks at 1.5x and 2x with exact duration and zero NaN samples", () => {
    for (const speed of [1.5, 2]) {
      const input = sine(2, 180);
      const stretcher = new WsolaStretcher(speed, RATE, RATE);
      const outL = new Float32Array(Math.ceil((2 / speed + 0.5) * RATE));
      const outR = new Float32Array(outL.length);
      let count = 0;
      for (let at = 0; at < input.length; at += 1024) {
        const chunk = input.subarray(at, Math.min(input.length, at + 1024));
        stretcher.pushInput(chunk, chunk);
        while (stretcher.canSynthesize() && stretcher.pullSample(outL, outR, count, false)) {
          count += 1;
        }
      }
      while (stretcher.pullSample(outL, outR, count, true)) count += 1;
      const out = outL.subarray(0, count);
      expect(Math.abs(count / RATE - 2 / speed)).toBeLessThan(0.08);
      expect(out.every((sample) => Number.isFinite(sample))).toBe(true);
      expect(Math.abs(estimateHz(out) - 180)).toBeLessThan(2);
    }
  });
});
