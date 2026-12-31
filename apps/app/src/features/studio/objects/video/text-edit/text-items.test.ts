import { describe, expect, it } from "vite-plus/test";

import { cutItems } from "../../../model/word-cuts";
import type { VideoObject } from "../video-model";
import { offersFor, sentencesOf, textItems } from "./text-items";

const video = {
  id: "v",
  kind: "video",
  start: 0,
  duration: 8,
  offset: 0,
  mediaDuration: 8,
} as VideoObject;
const word = (text: string, startMs: number) => ({
  text,
  startMs,
  endMs: startMs + 400,
});
const WORDS = [
  word("اِ", 500),
  word("سلام.", 1000),
  word("دوستان", 3000),
  word("خوبین", 3500),
];

describe("textItems", () => {
  const items = textItems(WORDS, video, {
    speech: [[5, 6]],
    envelope: new Float32Array(800),
  });

  it("adds the sounds nobody wrote, in their place", () => {
    expect(items.map((item) => item.text)).toEqual([
      "اِ",
      "سلام.",
      "دوستان",
      "خوبین",
      "",
    ]);
  });

  it("breaks sentences at punctuation and stops", () => {
    expect(sentencesOf(items, video)).toEqual([[0, 1], [2, 3], [4]]);
  });

  it("offers the hesitation and the sound, and not what is cut already", () => {
    const offers = offersFor(items, video, undefined);
    expect(offers.map((offer) => offer.kind)).toEqual(["filler", "sound"]);
    const cut = cutItems(video, items, [0]);
    expect(offersFor(items, cut, undefined).map((o) => o.kind)).toEqual([
      "sound",
    ]);
  });

  it("keeps a cut with no word as a sound that can be put back", () => {
    const cut = cutItems(video, items, [4]);
    const later = textItems(WORDS, cut, undefined);
    expect(later.filter((item) => !item.text)).toHaveLength(1);
  });
});
