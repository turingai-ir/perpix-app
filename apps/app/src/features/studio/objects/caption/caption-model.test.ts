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

describe("captionForVideo with speakers", () => {
  const video = {
    id: "video",
    kind: "video",
    start: 0,
    duration: 5,
    offset: 0,
  };
  const spoken = [
    { text: "سلام", startMs: 0, endMs: 300, speaker: "1" },
    { text: "خوبی", startMs: 400, endMs: 700, speaker: "2" },
  ];

  it("keeps who said each word, and a colour for each speaker", () => {
    const caption = captionForVideo(
      video,
      spoken,
      canvas,
      undefined,
      true,
      true,
    );

    expect(caption.speakers).toBe(true);
    expect(caption.words.map((word) => word.speaker)).toEqual(["1", "2"]);
    expect(caption.template.roles.speaker1?.color).toBeDefined();
    expect(caption.template.roles.speaker2?.color).toBeDefined();
  });

  it("is a caption without speakers when they were not asked for", () => {
    const caption = captionForVideo(video, spoken, canvas);

    expect(caption.speakers).toBeUndefined();
    expect(caption.words.every((word) => word.speaker === undefined)).toBe(
      true,
    );
    expect(caption.template.roles.speaker1).toBeUndefined();
  });
});

describe("persianPunctuation", () => {
  it("uses the Persian marks in Persian words only", () => {
    expect(persianPunctuation("درسته?")).toBe("درسته؟");
    expect(persianPunctuation("خب,")).toBe("خب،");
    expect(persianPunctuation("right?")).toBe("right?");
  });
});
