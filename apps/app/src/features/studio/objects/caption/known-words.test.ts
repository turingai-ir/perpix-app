import { describe, expect, it } from "vite-plus/test";

import type { DesignObject } from "../design-object";
import type { VideoObject } from "../video/video-model";
import { knownWords } from "./known-words";

const video = (id: string, fileId = "file-1") =>
  ({
    id,
    kind: "video",
    source: { kind: "gallery", fileId },
  }) as unknown as VideoObject;

const caption = (videoId: string, latinWords?: boolean, speakers?: boolean) =>
  ({
    id: `caption-${videoId}`,
    kind: "caption",
    videoId,
    latinWords,
    speakers,
    words: [{ text: "سلام", startMs: 0, endMs: 300 }],
  }) as unknown as DesignObject;

describe("known words", () => {
  it("reuses the words of another clip of the same file", () => {
    const objects = [video("a"), caption("a")];

    expect(knownWords(objects, video("b"))).toEqual([
      { text: "سلام", startMs: 0, endMs: 300 },
    ]);
  });

  it("does not reuse words made another way", () => {
    const objects = [video("a"), caption("a", false)];

    expect(knownWords(objects, video("b"), true)).toBeUndefined();
    expect(knownWords(objects, video("b"), false)).toBeDefined();
  });

  it("counts a caption made before the option was kept as made with the default", () => {
    const objects = [video("a"), caption("a")];

    expect(knownWords(objects, video("b"), false)).toBeUndefined();
  });

  it("does not reuse words made with the speakers told apart, or without, for the other", () => {
    const told = [video("a"), caption("a", true, true)];
    const plain = [video("a"), caption("a")];

    expect(knownWords(told, video("b"), true, false)).toBeUndefined();
    expect(knownWords(plain, video("b"), true, true)).toBeUndefined();
    expect(knownWords(told, video("b"), true, true)).toBeDefined();
  });

  it("does not reuse the words of a different file", () => {
    const objects = [video("a", "file-2"), caption("a")];

    expect(knownWords(objects, video("b"))).toBeUndefined();
  });
});
