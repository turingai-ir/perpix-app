import { normalizeTemplate } from "@perpix/caption-renderer";
import { describe, expect, it } from "vite-plus/test";

import { withWordsPerPage } from "./caption-style";
import { setWordEmphasis } from "./caption-words";

describe("words per caption", () => {
  const template = normalizeTemplate(undefined);

  it("sets how many words a caption shows together", () => {
    expect(withWordsPerPage(template, 2).layout.wordsPerPage).toBe(2);
  });

  it("keeps the number between one and eight, as a whole number", () => {
    expect(withWordsPerPage(template, 0).layout.wordsPerPage).toBe(1);
    expect(withWordsPerPage(template, 99).layout.wordsPerPage).toBe(8);
    expect(withWordsPerPage(template, 3.6).layout.wordsPerPage).toBe(4);
  });

  it("leaves the rest of the look alone", () => {
    const next = withWordsPerPage(template, 5);

    expect(next.base).toBe(template.base);
    expect(next.layout.anchor).toBe(template.layout.anchor);
  });
});

describe("key words", () => {
  const words = [
    { text: "الف", startMs: 0, endMs: 300, role: "accent" },
    { text: "ب", startMs: 400, endMs: 700 },
  ];

  it("marks one word as a key word and keeps its time and other marks", () => {
    const next = setWordEmphasis(words, 0, true);

    expect(next[0]).toEqual({ ...words[0], emphasis: true });
    expect(next[1]).toBe(words[1]);
  });

  it("takes the mark off again", () => {
    const marked = setWordEmphasis(words, 1, true);

    expect(setWordEmphasis(marked, 1, false)[1]).toEqual(words[1]);
  });

  it("does nothing for a word that is not there", () => {
    expect(setWordEmphasis(words, 5, true)).toEqual(words);
  });
});
