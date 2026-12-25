import { describe, expect, it } from "vite-plus/test";

import { countWords, easePace, readingTime, scrollSpeed } from "./prompter";

describe("the prompter's text", () => {
  it("counts words, not signs between them", () => {
    expect(countWords("سلام، دوستان – امروز ۳ نکته دارم.\n\nاولی:")).toBe(7);
    expect(countWords("  \n ")).toBe(0);
  });

  it("knows how long reading takes", () => {
    expect(readingTime("یک دو سه چهار", 120)).toBe(2);
    expect(readingTime("", 120)).toBe(0);
  });

  it("moves the whole text by in the time reading it takes", () => {
    // 100 words at 120 a minute take 50 seconds.
    expect(scrollSpeed(1000, 100, 120) * 50).toBeCloseTo(1000);
    expect(scrollSpeed(1000, 0, 120)).toBe(0);
  });

  it("eases in and out and stays between still and full speed", () => {
    expect(easePace(0, true, 0.15)).toBeCloseTo(0.5);
    expect(easePace(0.9, true, 1)).toBe(1);
    expect(easePace(1, false, 0.15)).toBeCloseTo(0.5);
    expect(easePace(0.1, false, 1)).toBe(0);
  });
});
