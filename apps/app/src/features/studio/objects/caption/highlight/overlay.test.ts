import { normalizeTemplate, type CaptionWord } from "@perpix/caption-renderer";
import { describe, expect, it } from "vite-plus/test";

import { captionObjectSchema, type CaptionHighlight } from "../caption-model";
import { shownCaption } from "./overlay";

const word = (
  text: string,
  startMs: number,
  extra: Partial<CaptionWord> = {},
): CaptionWord => ({ text, startMs, endMs: startMs + 100, ...extra });

const template = normalizeTemplate(undefined);

const on: CaptionHighlight = {
  on: true,
  density: "medium",
  picks: {
    keys: [0],
    emojis: [
      [0, "💰"],
      [100, "🏠"],
    ],
  },
};

describe("highlight drawn over a caption", () => {
  it("leaves the caption itself as it was", () => {
    const words = [word("پول", 0), word("خانه", 100)];
    const before = structuredClone(words);

    const shown = shownCaption({ words, template, highlight: on });

    expect(words).toEqual(before);
    expect(shown.words.map((w) => w.emoji)).toEqual(["💰", "🏠"]);
    expect(shown.words.map((w) => w.emphasis)).toEqual([true, undefined]);
    expect(shown.words[1]?.role).toBe("normal");
    expect(shown.template.roles.key).toBeDefined();
  });

  it("is gone when turned off", () => {
    const words = [word("پول", 0)];

    const shown = shownCaption({
      words,
      template,
      highlight: { ...on, on: false },
    });

    expect(shown.words).toBe(words);
    expect(shown.template).toBe(template);
  });

  it("gives way to what the user chose for a word", () => {
    const words = [
      word("پول", 0, { role: "normal", emoji: "" }),
      word("خانه", 100, { emphasis: true, emoji: "🔥" }),
    ];

    const shown = shownCaption({ words, template, highlight: on });

    expect(shown.words).toEqual(words);
  });

  it("can leave the emojis out", () => {
    const shown = shownCaption({
      words: [word("پول", 0)],
      template,
      highlight: { ...on, emojis: false },
    });

    expect(shown.words[0]?.emoji).toBeUndefined();
    expect(shown.words[0]?.emphasis).toBe(true);
  });

  it("is the same object until something changes, so it is laid out once", () => {
    const caption = { words: [word("پول", 0)], template, highlight: on };

    expect(shownCaption({ ...caption })).toBe(shownCaption({ ...caption }));
  });

  it("is lifted off a caption that had it written into its words", () => {
    const saved = captionObjectSchema.parse({
      id: "c",
      kind: "caption",
      words: [
        word("پول", 0, { emphasis: true, emoji: "💰" }),
        word("خانه", 100, { role: "normal" }),
      ],
      highlight: {
        density: "high",
        autoEmojis: [[0, "💰"]],
        undo: {
          words: [
            [0, null, null],
            [1, null, null],
          ],
          marks: "kn",
          addedKeyRole: false,
        },
      },
      template,
      x: 0,
      y: 0,
      width: 100,
      height: 100,
      rotation: 0,
      start: 0,
      duration: 1,
    });

    expect(saved.words).toEqual([word("پول", 0), word("خانه", 100)]);
    expect(saved.highlight).toEqual({
      on: true,
      density: "high",
      picks: { keys: [0], emojis: [[0, "💰"]] },
    });
  });
});
