import { describe, expect, it } from "vite-plus/test";

import {
  nudgeWord,
  removeWord,
  setWordText,
  wordDesignTime,
} from "./caption-words";

const words = [
  { text: "سلام", startMs: 100, endMs: 400 },
  { text: "دنیا", startMs: 500, endMs: 900 },
];

describe("caption words", () => {
  it("changes only the text of the word asked", () => {
    expect(setWordText(words, 1, "جهان")).toEqual([
      words[0],
      { text: "جهان", startMs: 500, endMs: 900 },
    ]);
  });

  it("moves a start but never before 0 or past the end", () => {
    expect(nudgeWord(words, 0, "start", -500)[0]?.startMs).toBe(0);
    expect(nudgeWord(words, 0, "start", 5000)[0]?.startMs).toBe(350);
  });

  it("moves an end but keeps the word at least the shortest length", () => {
    expect(nudgeWord(words, 0, "end", 100)[0]?.endMs).toBe(500);
    expect(nudgeWord(words, 0, "end", -5000)[0]?.endMs).toBe(150);
  });

  it("removes a word", () => {
    expect(removeWord(words, 0)).toEqual([words[1]]);
  });

  it("maps a word start time into design timeline time, respecting offset and clip bounds", () => {
    expect(
      wordDesignTime({ startMs: 1500 }, { start: 0, duration: 8, offset: 0 }),
    ).toBe(1.5);
    expect(
      wordDesignTime({ startMs: 4500 }, { start: 5, duration: 4, offset: 3 }),
    ).toBe(6.5);
    expect(
      wordDesignTime({ startMs: 1000 }, { start: 5, duration: 4, offset: 3 }),
    ).toBe(5);
    expect(
      wordDesignTime({ startMs: 12000 }, { start: 5, duration: 4, offset: 3 }),
    ).toBe(9);
  });
});
