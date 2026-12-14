import { describe, expect, it } from "vite-plus/test";

import { setWordEmphasis } from "./caption-words";

describe("key words", () => {
  const words = [
    { text: "الف", startMs: 0, endMs: 300, role: "accent" },
    { text: "ب", startMs: 400, endMs: 700 },
  ];

  it("marks one word as a key word and keeps its time", () => {
    const next = setWordEmphasis(words, 1, true);

    expect(next[1]).toEqual({
      text: "ب",
      startMs: 400,
      endMs: 700,
      emphasis: true,
    });
    expect(next[0]).toBe(words[0]);
  });

  it("a word made plain by smart highlight can be marked again by hand", () => {
    const plain = [{ text: "ب", startMs: 0, endMs: 100, role: "normal" }];

    expect(setWordEmphasis(plain, 0, true)[0]).toEqual({
      text: "ب",
      startMs: 0,
      endMs: 100,
      emphasis: true,
    });
  });

  it("taking the mark off says the word is plain, so a template rule does not bring it back", () => {
    const marked = setWordEmphasis(words, 1, true);

    expect(setWordEmphasis(marked, 1, false)[1]).toEqual({
      text: "ب",
      startMs: 400,
      endMs: 700,
      role: "normal",
    });
  });

  it("does nothing for a word that is not there", () => {
    expect(setWordEmphasis(words, 5, true)).toEqual(words);
  });
});
