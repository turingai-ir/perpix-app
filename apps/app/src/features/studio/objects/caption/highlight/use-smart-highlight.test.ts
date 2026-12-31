import { describe, expect, it } from "vite-plus/test";

import { keyWordCount } from "./use-smart-highlight";

describe("key word count", () => {
  it("counts the words drawn as key words, whatever made them so", () => {
    const words = [
      { text: "الف", startMs: 0, endMs: 1, emphasis: true },
      { text: "ب", startMs: 1, endMs: 2, role: "normal" },
      { text: "ج", startMs: 2, endMs: 3, emphasis: true },
      { text: "د", startMs: 3, endMs: 4 },
    ];

    expect(keyWordCount(words)).toBe(2);
    expect(keyWordCount([])).toBe(0);
  });
});
