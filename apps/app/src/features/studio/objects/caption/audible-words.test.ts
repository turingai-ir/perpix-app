import { describe, expect, it } from "vite-plus/test";

import { audibleWords, editHeard } from "./audible-words";

const word = (text: string, startMs: number) => ({
  text,
  startMs,
  endMs: startMs + 400,
});
const WORDS = [word("یک", 0), word("دو", 500), word("سه", 1000)];
const SKIPS: [number, number][] = [[0.45, 0.95]];

describe("audibleWords", () => {
  it("leaves out a word whose middle is cut, and keeps its answer", () => {
    const heard = audibleWords(WORDS, SKIPS);
    expect(heard.map((w) => w.text)).toEqual(["یک", "سه"]);
    expect(audibleWords(WORDS, SKIPS)).toBe(heard);
    expect(audibleWords(WORDS, undefined)).toBe(WORDS);
  });

  it("keeps the cut words when the shown ones are edited", () => {
    const edited = editHeard(WORDS, SKIPS, (heard) =>
      heard.map((w) => (w.text === "سه" ? { ...w, text: "۳" } : w)),
    );
    expect(edited.map((w) => w.text)).toEqual(["یک", "دو", "۳"]);
  });
});
