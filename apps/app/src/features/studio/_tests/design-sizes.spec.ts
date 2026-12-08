import { expect, test } from "@playwright/test";

import { fitCanvasSize, videoTitleFromName } from "../model/design-sizes";

test("keeps standard video dimensions unchanged", () => {
  expect(fitCanvasSize(1080, 1920)).toEqual({ width: 1080, height: 1920 });
  expect(fitCanvasSize(3840, 2160)).toEqual({ width: 3840, height: 2160 });
});

test("scales down oversized dimensions proportionally within backend bounds", () => {
  expect(fitCanvasSize(16000, 8000)).toEqual({ width: 8000, height: 4000 });
  expect(fitCanvasSize(10, 100)).toEqual({ width: 16, height: 100 });
});

test("builds a clean title from a video filename or falls back", () => {
  expect(videoTitleFromName("my-reel.mp4", "طرح بی‌نام", 120)).toBe("my-reel");
  expect(videoTitleFromName("clip.v2.mov", "طرح بی‌نام", 120)).toBe("clip.v2");
  expect(videoTitleFromName(".mp4", "طرح بی‌نام", 120)).toBe("طرح بی‌نام");
  expect(
    videoTitleFromName("a".repeat(200) + ".mp4", "طرح بی‌نام", 120),
  ).toHaveLength(120);
});
