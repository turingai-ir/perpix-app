import { describe, expect, it } from "vite-plus/test";

import { captionForVideo, persianPunctuation } from "./caption-model";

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

describe("persianPunctuation", () => {
  it("uses the Persian marks in Persian words only", () => {
    expect(persianPunctuation("درسته?")).toBe("درسته؟");
    expect(persianPunctuation("خب,")).toBe("خب،");
    expect(persianPunctuation("right?")).toBe("right?");
  });
});
