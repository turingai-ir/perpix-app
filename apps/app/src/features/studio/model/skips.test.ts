import { describe, expect, it } from "vite-plus/test";

import {
  clipMediaAt,
  clipMediaEnd,
  clipTimeOf,
  mediaAfter,
  playedUntil,
  straightClips,
  stretchStart,
  type SkippingClip,
} from "./skips";

/** Ten seconds of a file from its second 1, without 3 to 4 and 6 to 8.5: 6.5 s on the timeline, from 2. */
const clip: SkippingClip = {
  start: 2,
  duration: 6.5,
  offset: 1,
  skips: [
    [3, 4],
    [6, 8.5],
  ],
};

describe("skips", () => {
  it("plays a clip that leaves nothing out straight through", () => {
    const plain = { start: 2, duration: 3, offset: 1 };
    expect(clipMediaAt(plain, 3.5)).toBe(2.5);
    expect(clipTimeOf(plain, 2.5)).toBe(3.5);
    expect(clipMediaEnd(plain)).toBe(4);
    expect(straightClips(plain)).toEqual([plain]);
  });

  it("jumps over what is left out, and shows what comes after a cut on the cut", () => {
    expect(clipMediaAt(clip, 3.9)).toBeCloseTo(2.9);
    expect(clipMediaAt(clip, 4)).toBeCloseTo(4);
    expect(clipMediaAt(clip, 5.9)).toBeCloseTo(5.9);
    expect(clipMediaAt(clip, 6)).toBeCloseTo(8.5);
    expect(clipMediaAt(clip, 0)).toBe(1);
  });

  it("finds when a moment of the file is shown, and puts a left out one at its cut", () => {
    for (const time of [2, 3.3, 4, 5.5, 6, 8]) {
      expect(clipTimeOf(clip, clipMediaAt(clip, time))).toBeCloseTo(time);
    }
    expect(clipTimeOf(clip, 3.4)).toBeCloseTo(4);
    expect(clipTimeOf(clip, 7)).toBeCloseTo(6);
  });

  it("goes from played time to the file and back", () => {
    for (const played of [0, 2.5, 3, 4.2, 5, 9]) {
      expect(
        playedUntil(clip.skips, mediaAfter(clip.skips, played)),
      ).toBeCloseTo(played);
    }
  });

  it("knows where the part being played starts", () => {
    expect(stretchStart(clip.skips, 2)).toBe(0);
    expect(stretchStart(clip.skips, 4)).toBe(4);
    expect(stretchStart(clip.skips, 5)).toBe(4);
    expect(stretchStart(clip.skips, 9)).toBe(8.5);
    expect(stretchStart(undefined, 9)).toBe(0);
  });

  it("starts after what is left out at the very start of a file", () => {
    const late: SkippingClip = {
      start: 0,
      duration: 2,
      offset: 0,
      skips: [[0, 0.8]],
    };
    expect(clipMediaAt(late, 0)).toBeCloseTo(0.8);
    expect(straightClips(late)).toMatchObject([
      { start: 0, offset: 0.8, duration: 2 },
    ]);
  });

  it("takes what is left out after the end along, though the length is rounded down to a tenth", () => {
    const cut: SkippingClip = {
      start: 0,
      duration: 2.9,
      offset: 0,
      skips: [[2.97, 5]],
    };
    expect(clipMediaEnd(cut)).toBe(5);
  });

  it("splits the clip into stretches that follow one another and add up to it", () => {
    const pieces = straightClips(clip);
    expect(pieces.map(({ offset }) => offset)).toEqual([1, 4, 8.5]);
    expect(pieces.every(({ skips }) => skips === undefined)).toBe(true);
    expect(pieces.reduce((sum, { duration }) => sum + duration, 0)).toBeCloseTo(
      6.5,
    );
    pieces.slice(1).forEach((piece, index) => {
      const before = pieces[index]!;
      expect(piece.start).toBeCloseTo(before.start + before.duration);
    });
  });

  it("maps design time, media time, and pieces consistently when speed is changed", () => {
    const fast: SkippingClip = { ...clip, duration: 3.25, speed: 2 };
    expect(clipMediaAt(fast, 2)).toBeCloseTo(1);
    expect(clipMediaAt(fast, 3)).toBeCloseTo(4);
    expect(clipMediaAt(fast, 4)).toBeCloseTo(8.5);
    for (const time of [2, 2.5, 3, 3.5, 4, 5]) {
      expect(clipTimeOf(fast, clipMediaAt(fast, time))).toBeCloseTo(time);
    }
    const pieces = straightClips(fast);
    expect(pieces.map(({ offset }) => offset)).toEqual([1, 4, 8.5]);
    expect(pieces.reduce((sum, { duration }) => sum + duration, 0)).toBeCloseTo(
      3.25,
    );
    expect(pieces.every(({ speed }) => speed === 2)).toBe(true);
    expect(clipMediaEnd(fast)).toBeCloseTo(11);

    const slow: SkippingClip = {
      start: 0,
      duration: 6,
      offset: 1,
      speed: 0.5,
    };
    expect(clipMediaAt(slow, 4)).toBeCloseTo(3);
    expect(clipTimeOf(slow, 3)).toBeCloseTo(4);
    expect(clipMediaEnd(slow)).toBeCloseTo(4);
  });
});
