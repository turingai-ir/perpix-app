import { describe, expect, it } from "vite-plus/test";

import { previewRange } from "./preview-range";

const word = (startMs: number, endMs: number) => ({
  text: "کلمه",
  startMs,
  endMs,
});
const caption = (words: ReturnType<typeof word>[], clip = {}) => ({
  words,
  start: 0,
  duration: 30,
  offset: 0,
  ...clip,
});
const TWO = [word(500, 900), word(1000, 2500), word(6000, 8000)];

describe("previewRange", () => {
  it("repeats the first sentence, up to the pause after it", () => {
    expect(previewRange(caption(TWO), 0)).toEqual({ start: 0.5, end: 2.8 });
  });

  it("stays with the sentence the user is looking at", () => {
    expect(previewRange(caption(TWO), 7)?.start).toBe(6);
  });

  it("goes back to the first one after the last word", () => {
    expect(previewRange(caption(TWO), 20)?.start).toBe(0.5);
  });

  it("follows a clip that was moved and trimmed", () => {
    const moved = caption(TWO, { start: 10, offset: 5, duration: 4 });
    expect(previewRange(moved, 0)).toEqual({ start: 11, end: 13.3 });
  });

  it("cuts speech without pauses, and never repeats a blink", () => {
    const long = Array.from({ length: 40 }, (_, index) =>
      word(index * 500, index * 500 + 450),
    );
    const range = previewRange(caption(long), 0);
    expect(range!.end).toBeLessThanOrEqual(5.3);
    expect(previewRange(caption([word(1000, 1200)]), 0)).toEqual({
      start: 1,
      end: 2.5,
    });
  });

  it("has nothing to repeat without words", () => {
    expect(previewRange(caption([]), 0)).toBeNull();
  });
});
