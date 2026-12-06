import { describe, expect, it } from "vite-plus/test";

import {
  createVideoObject,
  isTrimmed,
  restoreVideo,
} from "../objects/video/video-model";

const video = (start: number, offset: number, duration: number) => ({
  ...createVideoObject(
    {
      source: { kind: "gallery", fileId: "f" },
      mediaId: "m",
      width: 100,
      height: 100,
      duration: 10,
      hasAudio: true,
      kept: true,
    } as never,
    { width: 100, height: 100 },
    { start: 0, duration: 10 },
  ),
  start,
  offset,
  duration,
});

describe("restoring a video", () => {
  it("gives a trimmed clip its whole video, keeping what is on screen in place", () => {
    const trimmed = video(5, 2, 4);
    expect(isTrimmed(trimmed)).toBe(true);
    const whole = restoreVideo(trimmed);
    expect(whole).toMatchObject({ start: 3, offset: 0, duration: 10 });
  });

  it("starts at zero when the design is too short for the whole video before the clip", () => {
    const whole = restoreVideo(video(1, 4, 3));
    expect(whole).toMatchObject({ start: 0, offset: 3, duration: 7 });
  });

  it("leaves an untouched video alone", () => {
    expect(isTrimmed(video(2, 0, 10))).toBe(false);
  });
});
