import { normalizeTemplate, type CaptionWord } from "@perpix/caption-renderer";
import { describe, expect, it } from "vite-plus/test";

import { highlightSchema } from "../caption-model";
import { highlightPatch, takeBackPatch } from "./apply-highlight";

const word = (
  text: string,
  startMs: number,
  extra: Partial<CaptionWord> = {},
): CaptionWord => ({ text, startMs, endMs: startMs + 100, ...extra });

const template = normalizeTemplate(undefined);
const caption = (words: CaptionWord[]) => ({ words, template });

describe("auto emoji", () => {
  it("puts the picked emojis on the words and keeps the ones the user chose", () => {
    const patch = highlightPatch(
      caption([word("پول", 0), word("خانه", 100, { emoji: "🔥" })]),
      {
        keyIndices: [],
        emojis: [
          { index: 0, emoji: "💰" },
          { index: 1, emoji: "🏠" },
        ],
      },
      "medium",
    );

    expect(patch.words.map((w) => w.emoji)).toEqual(["💰", "🔥"]);
    expect(patch.highlight.autoEmojis).toEqual([[0, "💰"]]);
    expect(highlightSchema.parse(patch.highlight)).toEqual(patch.highlight);
  });

  it("replaces the emojis of the run before, not one the user changed", () => {
    const first = highlightPatch(
      caption([word("پول", 0), word("خانه", 100)]),
      {
        keyIndices: [],
        emojis: [
          { index: 0, emoji: "💰" },
          { index: 1, emoji: "🏠" },
        ],
      },
      "medium",
    );
    const edited = [first.words[0]!, { ...first.words[1]!, emoji: "🔥" }];

    const second = highlightPatch(
      { ...first, words: edited },
      { keyIndices: [], emojis: [] },
      "medium",
    );

    expect(second.words.map((w) => w.emoji)).toEqual([undefined, "🔥"]);
    expect(second.highlight.autoEmojis).toEqual([]);
  });

  it("is taken back with the key words", () => {
    const words = [word("پول", 0), word("خانه", 100, { emoji: "🔥" })];
    const patch = highlightPatch(
      caption(words),
      { keyIndices: [0], emojis: [{ index: 0, emoji: "💰" }] },
      "low",
    );

    const back = takeBackPatch(patch, patch.highlight.undo!);

    expect(back.words).toEqual(words);
    expect(back.highlight).toEqual({ density: "low" });
  });

  it("turns emojis on in a template that hid them", () => {
    const hidden = { ...template, emoji: { enabled: false, size: 0.9 } };

    const patch = highlightPatch(
      { words: [word("پول", 0)], template: hidden },
      { keyIndices: [], emojis: [{ index: 0, emoji: "💰" }] },
      "medium",
    );

    expect(patch.template.emoji.enabled).toBe(true);
  });

  it("keeps the user's choice about auto emoji through a run and its undo", () => {
    const words = [word("پول", 0)];
    const patch = highlightPatch(
      {
        ...caption(words),
        highlight: { density: "medium", emojis: false },
      },
      { keyIndices: [0], emojis: [] },
      "medium",
    );

    expect(patch.highlight.emojis).toBe(false);
    expect(highlightSchema.parse(patch.highlight)).toEqual(patch.highlight);
    expect(takeBackPatch(patch, patch.highlight.undo!).highlight.emojis).toBe(
      false,
    );
  });
});
