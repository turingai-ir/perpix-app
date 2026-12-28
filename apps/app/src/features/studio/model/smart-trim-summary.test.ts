import { describe, expect, it } from "vite-plus/test";

import type { VideoObject } from "../objects/video/video-model";
import type { Span } from "./skips";
import { buildSmartTrimSummary, isAutoOffer } from "./smart-trim-summary";
import type { TextItem } from "./word-cuts";

const baseVideo = (overrides: Partial<VideoObject> = {}): VideoObject =>
  ({
    id: "v1",
    kind: "video",
    mediaId: "m1",
    start: 0,
    duration: 14,
    offset: 0,
    mediaDuration: 14,
    hasAudio: true,
    x: 0,
    y: 0,
    width: 1080,
    height: 1920,
    rotation: 0,
    opacity: 1,
    ...overrides,
  }) as VideoObject;

const SPEECH: Span[] = [
  [0, 2.6],
  [5.25, 7.25],
  [9.75, 11.5],
];

const ITEMS: TextItem[] = [
  { start: 0.1, end: 0.45, text: "اِ" },
  { start: 0.6, end: 1.0, text: "سلام" },
  { start: 1.1, end: 1.5, text: "اوم" },
  { start: 1.6, end: 2.0, text: "یعنی" },
  { start: 5.3, end: 5.9, text: "امروز" },
];

describe("isAutoOffer", () => {
  it("selects only clean hesitation fillers automatically", () => {
    expect(isAutoOffer({ kind: "filler", unclean: false })).toBe(true);
    expect(isAutoOffer({ kind: "filler", unclean: true })).toBe(false);
    expect(isAutoOffer({ kind: "retake", unclean: false })).toBe(false);
    expect(isAutoOffer({ kind: "repeat", unclean: false })).toBe(false);
    expect(isAutoOffer({ kind: "maybe", unclean: false })).toBe(false);
    expect(isAutoOffer({ kind: "sound", unclean: false })).toBe(false);
  });
});

describe("buildSmartTrimSummary", () => {
  it("summarizes pauses only when no captions exist", () => {
    const summary = buildSmartTrimSummary({
      video: baseVideo(),
      speech: SPEECH,
      level: "normal",
    });

    expect(summary.pauseCount).toBe(3);
    expect(summary.fillerCount).toBe(0);
    expect(summary.autoIndices).toEqual([]);
    expect(summary.saved).toBeGreaterThan(4);
    expect(summary.before).toBe(14);
    expect(summary.after).toBe(summary.preview.duration);
    expect(summary.tooShort).toBe(false);
    expect(summary.preview.skips?.length).toBe(3);
  });

  it("combines pauses and clean fillers into one preview while counting all offers", () => {
    const summary = buildSmartTrimSummary({
      video: baseVideo(),
      speech: SPEECH,
      level: "normal",
      items: ITEMS,
      offers: [
        { kind: "filler", indices: [0], unclean: false },
        { kind: "filler", indices: [2], unclean: true },
        { kind: "maybe", indices: [3], unclean: false },
      ],
    });

    expect(summary.pauseCount).toBe(3);
    expect(summary.fillerCount).toBe(1);
    expect(summary.autoIndices).toEqual([0]);
    expect(summary.preview.cuts?.length).toBe(1);
    expect(summary.preview.skips?.length).toBeGreaterThanOrEqual(3);
    expect(summary.tooShort).toBe(false);
  });

  it("returns zero savings when there is no speech", () => {
    const summary = buildSmartTrimSummary({
      video: baseVideo(),
      speech: [],
      level: "normal",
    });

    expect(summary.pauseCount).toBe(0);
    expect(summary.saved).toBe(0);
    expect(summary.after).toBe(14);
    expect(summary.tooShort).toBe(false);
  });

  it("flags tooShort when cutting would leave less than MIN_DURATION", () => {
    const summary = buildSmartTrimSummary({
      video: baseVideo({ duration: 1, mediaDuration: 1 }),
      speech: [[0.1, 0.2]],
      level: "fast",
      items: [{ start: 0.1, end: 0.2, text: "اِ" }],
      offers: [{ kind: "filler", indices: [0], unclean: false }],
    });

    expect(summary.tooShort).toBe(true);
  });
});
