import { describe, expect, it } from "vite-plus/test";

import {
  nudgeWord,
  removeWord,
  replacePageWords,
  setWordText,
  wordDesignTime,
  wordsAsPlayed,
  editPageWords,
  setWordEmoji,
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

  it("times the words by the finished video when parts of it are left out", () => {
    const clip = { start: 1, duration: 4, offset: 0 };
    expect(wordsAsPlayed(words, clip)).toBe(words);
    expect(wordsAsPlayed(words, undefined)).toBe(words);
    const spoken = [
      { text: "یک", startMs: 500, endMs: 1000 },
      { text: "دو", startMs: 2200, endMs: 2600 },
      { text: "سه", startMs: 4000, endMs: 4500 },
      { text: "چهار", startMs: 9000, endMs: 9500 },
    ];
    expect(wordsAsPlayed(spoken, { ...clip, skips: [[2, 3]] })).toEqual([
      { text: "یک", startMs: 1500, endMs: 2000 },
      { text: "سه", startMs: 4000, endMs: 4500 },
    ]);
  });

  it("replaces a page preserving timing when word count matches", () => {
    const styled = [
      { text: "hello", startMs: 100, endMs: 400, role: "accent" as const },
      { text: "world", startMs: 400, endMs: 900, emphasis: true },
      { text: "next", startMs: 1000, endMs: 1500 },
    ];
    const next = replacePageWords(styled, 0, 2, "سلام دنیا");
    expect(next).toEqual([
      { text: "سلام", startMs: 100, endMs: 400, role: "accent" },
      { text: "دنیا", startMs: 400, endMs: 900, emphasis: true },
      { text: "next", startMs: 1000, endMs: 1500 },
    ]);
  });

  it("replaces a page redistributing time span when word count changes", () => {
    const styled = [
      { text: "a", startMs: 100, endMs: 400 },
      { text: "b", startMs: 400, endMs: 900 },
      { text: "next", startMs: 1000, endMs: 1500 },
    ];
    const next = replacePageWords(styled, 0, 2, "one two three four");
    expect(next).toHaveLength(5);
    expect(next.slice(0, 4).map((w) => w.text)).toEqual([
      "one",
      "two",
      "three",
      "four",
    ]);
    expect(next[0]?.startMs).toBe(100);
    expect(next[3]?.endMs).toBe(900);
    expect(next[4]).toEqual({ text: "next", startMs: 1000, endMs: 1500 });
  });

  it("keeps the highlight of the other words of a page when a term is typed as one word", () => {
    const page = [
      { text: "وارد", startMs: 0, endMs: 400, emphasis: true },
      { text: "پر", startMs: 500, endMs: 700 },
      { text: "پیکس", startMs: 700, endMs: 1000 },
      { text: "بشید", startMs: 1100, endMs: 1500, role: "accent" },
      { text: "بعدی", startMs: 1600, endMs: 2000 },
    ];

    const next = replacePageWords(page, 0, 4, "وارد PerPix بشید");

    expect(next).toEqual([
      page[0],
      { text: "PerPix", startMs: 500, endMs: 1000 },
      page[3],
      page[4],
    ]);
  });
});

describe("a word's emoji", () => {
  const words = [{ text: "پول", startMs: 0, endMs: 100 }];

  it("is set and taken off", () => {
    const set = setWordEmoji(words, 0, "💰");

    expect(set[0]?.emoji).toBe("💰");
    expect(setWordEmoji(set, 0, undefined)).toEqual(words);
  });
});

describe("editing a page on the video", () => {
  const words = [
    { text: "قبل", startMs: 0, endMs: 100 },
    { text: "پول", startMs: 100, endMs: 200, emoji: "💰" },
    { text: "داریم", startMs: 200, endMs: 300 },
  ];

  it("changes the text and the emojis picked, counted from the page's first word", () => {
    const next = editPageWords(words, 1, 2, "پول داشتیم", {
      0: undefined,
      1: "🔥",
    });

    expect(next.map((word) => word.text)).toEqual(["قبل", "پول", "داشتیم"]);
    expect(next.map((word) => word.emoji)).toEqual([
      undefined,
      undefined,
      "🔥",
    ]);
  });

  it("ignores a pick for a word the new text no longer has", () => {
    const next = editPageWords(words, 1, 2, "پول", { 1: "🔥" });

    expect(next.map((word) => word.text)).toEqual(["قبل", "پول"]);
    expect(next.some((word) => word.emoji === "🔥")).toBe(false);
  });
});
