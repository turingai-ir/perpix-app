import { describe, expect, it } from "vite-plus/test";

import { captionWordOf } from "./transcript";

const heard = { text: "قهوه", start_ms: 100, end_ms: 400, speaker: null };

describe("captionWordOf", () => {
  it("moves a heard word to the video's time and keeps its suggested emoji as a hint", () => {
    expect(captionWordOf({ ...heard, emoji: "☕" }, 1000)).toEqual({
      text: "قهوه",
      startMs: 1100,
      endMs: 1400,
      hint: { text: "قهوه", emoji: "☕" },
    });
  });

  it("has no hint without a suggestion", () => {
    expect(captionWordOf({ ...heard, emoji: null }, 0)).toEqual({
      text: "قهوه",
      startMs: 100,
      endMs: 400,
    });
  });
});
