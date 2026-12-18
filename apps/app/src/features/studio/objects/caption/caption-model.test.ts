import { describe, expect, it } from "vite-plus/test";

import { captionForVideo, captionObjectSchema } from "./caption-model";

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

describe("text size", () => {
  const video = {
    id: "video",
    kind: "video",
    start: 0,
    duration: 5,
    offset: 0,
  };
  const spoken = [{ text: "قهوه", startMs: 0, endMs: 400 }];

  it("starts smaller on a portrait video only", () => {
    const portrait = captionForVideo(video, spoken, canvas);
    const wide = captionForVideo(video, spoken, {
      width: 1920,
      height: 1080,
    });
    const square = captionForVideo(video, spoken, {
      width: 1080,
      height: 1080,
    });

    expect(portrait.textScale).toBe(0.5);
    expect(wide.textScale).toBeUndefined();
    expect(square.textScale).toBeUndefined();
  });

  it("is kept when a saved caption is read back, within its bounds", () => {
    const caption = captionForVideo(video, spoken, canvas);
    const { textScale: _scale, ...without } = caption;

    expect(
      captionObjectSchema.parse({ ...caption, textScale: 0.25 }).textScale,
    ).toBe(0.25);
    expect(
      captionObjectSchema.parse({ ...caption, textScale: 1.25 }).textScale,
    ).toBe(1.25);
    expect(captionObjectSchema.parse(without).textScale).toBeUndefined();
    expect(
      captionObjectSchema.safeParse({ ...caption, textScale: 3 }).success,
    ).toBe(false);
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
