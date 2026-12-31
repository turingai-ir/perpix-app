import { describe, expect, it } from "vite-plus/test";

import type { VideoObject } from "../objects/video/video-model";
import { versionOf, type DesignDocument } from "./document";
import { composeSkips, planPauses, withSkips } from "./pauses";
import { straightClips, subtractSpan, unionSpans, type Span } from "./skips";
import {
  clipRange,
  cutItems,
  cutSpans,
  isItemCut,
  restoreItems,
  type TextItem,
} from "./word-cuts";

const video = (over: Partial<VideoObject> = {}) =>
  ({
    id: "v",
    kind: "video",
    start: 0,
    duration: 12,
    offset: 0,
    mediaDuration: 12,
    ...over,
  }) as VideoObject;

const word = (start: number, end: number, text = "کلمه"): TextItem => ({
  start,
  end,
  text,
});
/** Six words with 0.4 s between them. */
const WORDS = Array.from({ length: 6 }, (_, i) =>
  word(0.5 + i * 1.9, 2 + i * 1.9),
);

describe("spans", () => {
  it("joins what overlaps or is nearly touching", () => {
    expect(
      unionSpans(
        [
          [5, 6],
          [1, 2],
          [2.05, 3],
        ],
        0.12,
      ),
    ).toEqual([
      [1, 3],
      [5, 6],
    ]);
  });

  it("takes a hole out", () => {
    expect(subtractSpan([[1, 6]], [2, 3])).toEqual([
      [1, 2],
      [3, 6],
    ]);
  });
});

describe("cutSpans", () => {
  it("leaves a little silence after the word before and before the word after", () => {
    expect(cutSpans(WORDS, new Set([2]), [0, 12]).spans).toEqual([
      [3.98, 6.14],
    ]);
  });

  it("cuts to the clip's own edges at its first and last words", () => {
    expect(cutSpans(WORDS, new Set([0, 5]), [0, 12]).spans).toEqual([
      [0, 2.34],
      [9.68, 12],
    ]);
  });

  it("moves an edge to the quietest moment near it", () => {
    const envelope = new Float32Array(1200).fill(-20);
    envelope[401] = -70;
    envelope[611] = -70;
    const { spans, unclean } = cutSpans(WORDS, new Set([2]), [0, 12], envelope);
    expect(spans[0]![0]).toBeCloseTo(4.015);
    expect(spans[0]![1]).toBeCloseTo(6.115);
    expect(unclean).toBe(false);
  });

  it("says when there is nowhere quiet to cut", () => {
    const touching = [word(0, 1), word(1, 2), word(2, 3)];
    const envelope = new Float32Array(300).fill(-20);
    expect(cutSpans(touching, new Set([1]), [0, 3], envelope).unclean).toBe(
      true,
    );
  });
});

describe("cutItems and restoreItems", () => {
  it("cuts words, shortens the clip, and puts them back exactly", () => {
    const whole = video();
    const cut = cutItems(whole, WORDS, [2]);
    expect(cut.cuts).toEqual([[3.98, 6.14]]);
    expect(cut.skips).toEqual(cut.cuts);
    expect(cut.duration).toBeCloseTo(9.8);
    expect(isItemCut(WORDS[2]!, cut.skips)).toBe(true);
    const back = restoreItems(cut, WORDS, [2]);
    expect(back.cuts).toBeUndefined();
    expect(back.skips).toBeUndefined();
    expect(back.duration).toBeCloseTo(12);
  });

  it("restores one word of a cut run and keeps the rest cut", () => {
    const cut = cutItems(video(), WORDS, [1, 2, 3]);
    const back = restoreItems(cut, WORDS, [2]);
    expect(WORDS.map((item) => isItemCut(item, back.skips))).toEqual([
      false,
      true,
      false,
      true,
      false,
      false,
    ]);
  });

  it("joins a new cut with the one next to it", () => {
    const cut = cutItems(cutItems(video(), WORDS, [1]), WORDS, [2]);
    expect(cut.skips).toHaveLength(1);
  });

  it.each([
    ["a whole video", video()],
    ["a clip trimmed at both ends", video({ offset: 2, duration: 7.4 })],
    ["a clip whose end is off a tenth", video({ duration: 9.3 })],
  ])("does not wear %s down by cutting and restoring", (_, start) => {
    let current = start;
    for (let round = 0; round < 50; round++) {
      current = cutItems(current, WORDS, [2 + (round % 2)]);
      current = restoreItems(current, WORDS, [2 + (round % 2)]);
    }
    expect(current.duration).toBeCloseTo(start.duration, 5);
    expect(clipRange(current)[1]).toBeCloseTo(clipRange(start)[1], 5);
  });
});

describe("pauses and text cuts together", () => {
  const pauses: Span[] = [[2.2, 2.3]];

  it("keeps the old form while nothing is cut from the text", () => {
    const paused = composeSkips(video(), { pauses });
    expect(paused.skips).toEqual(pauses);
    expect(paused.cuts).toBeUndefined();
    expect(paused.pauses).toBeUndefined();
  });

  it("takes the pauses off without the text cuts", () => {
    const both = cutItems(withSkips(video(), pauses), WORDS, [3]);
    expect(both.pauses).toEqual(pauses);
    const off = composeSkips(both, { pauses: [] });
    expect(off.skips).toEqual(both.cuts);
  });

  it("measures a pause level against the video with its text cuts", () => {
    const cut = cutItems(video(), WORDS, [3]);
    const plan = planPauses(cut, [[0.5, 11.5]], "normal");
    expect(plan.before).toBeCloseTo(cut.duration);
  });
});

describe("what is saved", () => {
  const documentOf = (object: VideoObject) =>
    ({ objects: [object] }) as unknown as DesignDocument;

  it("is version 3 only with something an older app would lose", () => {
    expect(versionOf(documentOf(video()))).toBe(2);
    expect(versionOf(documentOf(withSkips(video(), [[1, 2]])))).toBe(2);
    expect(versionOf(documentOf(video({ punch: true })))).toBe(3);
    expect(versionOf(documentOf(cutItems(video(), WORDS, [1])))).toBe(3);
  });
});

describe("the sound at a cut", () => {
  it("fades only the edges a cut made", () => {
    const pieces = straightClips({
      start: 0,
      offset: 0,
      duration: 6,
      skips: [
        [2, 3],
        [5, 6],
      ] as Span[],
    });
    expect(pieces.map((p) => [p.fadeIn, p.fadeOut])).toEqual([
      [false, true],
      [true, true],
      [true, false],
    ]);
  });
});
