import { describe, expect, it } from "vite-plus/test";

import { WsolaStretcher } from "../workers/time-stretch";
import { pullStretchedChunk } from "./fallback-stretch";

const RATE = 48_000;

function estimateHz(buf: Float32Array): number {
  let crossings = 0;
  const start = Math.floor(buf.length * 0.15);
  const end = Math.floor(buf.length * 0.85);
  for (let i = start + 1; i < end; i++) {
    if (buf[i - 1]! <= 0 && buf[i]! > 0) crossings += 1;
  }
  return crossings / ((end - start) / RATE);
}

describe("pullStretchedChunk", () => {
  it("streams multi-piece audio seamlessly at 1.5x without changing pitch", () => {
    const stretcher = new WsolaStretcher(1.5, RATE, RATE);
    const totalIn = RATE * 2;
    const sine = new Float32Array(totalIn);
    for (let i = 0; i < totalIn; i++) {
      sine[i] = 0.5 * Math.sin((2 * Math.PI * 220 * i) / RATE);
    }

    const parts: Float32Array[] = [];
    for (let at = 0; at < totalIn; at += 16_000) {
      const piece = sine.subarray(at, Math.min(totalIn, at + 16_000));
      stretcher.pushInput(piece, piece);
      const chunk = pullStretchedChunk(stretcher, false);
      if (chunk) parts.push(chunk[0]);
    }
    const tail = pullStretchedChunk(stretcher, true);
    if (tail) parts.push(tail[0]);

    const len = parts.reduce((sum, part) => sum + part.length, 0);
    const joined = new Float32Array(len);
    let offset = 0;
    for (const part of parts) {
      joined.set(part, offset);
      offset += part.length;
    }

    expect(Math.abs(len / RATE - 2 / 1.5)).toBeLessThan(0.06);
    expect(joined.every((sample) => Number.isFinite(sample))).toBe(true);
    expect(Math.abs(estimateHz(joined) - 220)).toBeLessThan(2);
  });

  it("returns null when not enough input is buffered for a non-flushed pull", () => {
    const stretcher = new WsolaStretcher(1.5, RATE, RATE);
    const tiny = new Float32Array(256).fill(0.1);
    stretcher.pushInput(tiny, tiny);
    expect(pullStretchedChunk(stretcher, false)).toBeNull();
    const flushed = pullStretchedChunk(stretcher, true);
    expect(flushed).not.toBeNull();
    expect(flushed![0].length).toBeGreaterThan(0);
  });
});
