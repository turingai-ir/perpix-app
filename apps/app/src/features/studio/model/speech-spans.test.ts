import { describe, expect, it } from "vite-plus/test";

import { loudnessOf, speechSpans } from "./speech-spans";

const STEP = 0.01;
/** Frames from `[seconds, chance, loudness]` stretches. */
const frames = (...parts: Array<[number, number, number]>) => {
  const chances: number[] = [];
  const loudness: number[] = [];
  for (const [seconds, chance, level] of parts) {
    for (let index = 0; index < Math.round(seconds / STEP); index++) {
      chances.push(chance);
      loudness.push(level);
    }
  }
  return speechSpans(chances, loudness, STEP);
};
const rounded = (spans: ReturnType<typeof frames>) =>
  spans.map((span) => span.map((time) => Math.round(time * 100) / 100));

describe("speechSpans", () => {
  it("finds the speech between silences", () => {
    expect(
      rounded(frames([1, 0, -60], [2, 0.9, -20], [1, 0.1, -55], [1, 0.8, -22])),
    ).toEqual([
      [1, 3],
      [4, 5],
    ]);
  });

  it("does not break a word at a quiet sound in it", () => {
    expect(
      rounded(
        frames([1, 0.9, -20], [0.3, 0.45, -36], [0.1, 0, -50], [1, 0.9, -20]),
      ),
    ).toEqual([[0, 2.4]]);
  });

  it("keeps a sound as loud as the speech, such as a clap or music", () => {
    expect(
      rounded(frames([1, 0.9, -20], [1, 0, -60], [0.5, 0.1, -18], [1, 0, -60])),
    ).toEqual([
      [0, 1],
      [2, 2.5],
    ]);
  });

  it("takes a click for nothing", () => {
    expect(
      rounded(frames([1, 0.9, -20], [1, 0, -60], [0.03, 0, -10], [1, 0, -60])),
    ).toEqual([[0, 1]]);
  });

  it("finds nothing where nobody speaks", () => {
    expect(frames([3, 0.1, -15], [0.1, 0.9, -15])).toEqual([]);
  });
});

it("measures silence as very quiet and a full square wave as 0", () => {
  expect(loudnessOf(new Float32Array(480))).toBeLessThan(-90);
  expect(loudnessOf(new Float32Array(480).fill(1))).toBeCloseTo(0);
});
