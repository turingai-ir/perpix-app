import { describe, expect, it } from "vite-plus/test";

import {
  captionForVideo,
  captionObjectSchema,
  persianPunctuation,
} from "./caption-model";

const canvas = { width: 1080, height: 1920 };

describe("captionForVideo", () => {
  it("runs with the video's clip and keeps the words in the video's time", () => {
    const caption = captionForVideo(
      { id: "video", kind: "video", start: 2, duration: 5, offset: 3 },
      [
        { text: " سلام ", startMs: 3000, endMs: 3400 },
        { text: " ", startMs: 3400, endMs: 3500 },
      ],
      canvas,
    );
    expect(caption).toMatchObject({
      kind: "caption",
      start: 2,
      duration: 5,
      offset: 3,
    });
    expect(caption.id).not.toBe("video");
    expect(caption.words).toEqual([
      { text: "سلام", startMs: 3000, endMs: 3400 },
    ]);
  });
});

describe("captionObjectSchema", () => {
  it("keeps a word's suggested emoji when a saved caption is read back", () => {
    const hint = { text: "قهوه", emoji: "☕" };
    const caption = captionForVideo(
      { id: "video", kind: "video", start: 0, duration: 5, offset: 0 },
      [{ text: "قهوه", startMs: 0, endMs: 400, hint }],
      canvas,
    );

    expect(captionObjectSchema.parse(caption).words[0]?.hint).toEqual(hint);
  });
});

describe("captionForVideo's suggested emojis", () => {
  it("still belongs to a word whose punctuation was made Persian", () => {
    const caption = captionForVideo(
      { id: "video", kind: "video", start: 0, duration: 5, offset: 0 },
      [
        {
          text: "قهوه?",
          startMs: 0,
          endMs: 400,
          hint: { text: "قهوه?", emoji: "☕" },
        },
      ],
      canvas,
    );

    expect(caption.words[0]?.hint).toEqual({ text: "قهوه؟", emoji: "☕" });
  });
});

describe("persianPunctuation", () => {
  it("uses the Persian marks in Persian words only", () => {
    expect(persianPunctuation("درسته?")).toBe("درسته؟");
    expect(persianPunctuation("خب,")).toBe("خب،");
    expect(persianPunctuation("right?")).toBe("right?");
  });

  it.each([
    ["خب;", "خب؛"],
    ["سلام,چطوری?", "سلام،چطوری؟"],
    ["«درسته»?", "«درسته»؟"],
    ["(بله),", "(بله)،"],
    ["واقعا?!", "واقعا؟!"],
    ["چی?؟", "چی؟؟"],
    ["نه...", "نه..."],
    ["نه…", "نه…"],
    ["سلام.", "سلام."],
    ["", ""],
  ])("converts %s to %s", (input, expected) => {
    expect(persianPunctuation(input)).toBe(expected);
  });

  it.each([
    "۱,۲۰۰",
    "۳,۵",
    "۱٬۲۰۰",
    "1,200",
    "ok,",
    "what?",
    "iPhone;",
    "a,b;c?",
  ])("leaves %s alone", (input) => {
    expect(persianPunctuation(input)).toBe(input);
  });

  it("keeps a number's separator when a Persian mark follows it", () => {
    expect(persianPunctuation("۱,۲۰۰,")).toBe("۱,۲۰۰،");
  });
});
