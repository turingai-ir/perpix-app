import { describe, expect, it } from "vite-plus/test";

import { isTrimmed, restoreVideo, type VideoObject } from "../objects/video/video-model";
import { splitObject } from "./clip-edits";
import type { DesignDocument } from "./document";
import { retimeWithOffset } from "./offset-clip";
import { applySkips, speedFits, withSkips, withSpeed } from "./pauses";

const makeVideo = (patch: Partial<VideoObject> = {}): VideoObject =>
  ({
    id: "v1",
    kind: "video",
    source: { kind: "gallery", fileId: "f1", name: "a.mp4" },
    mediaId: "m1",
    mediaDuration: 8,
    start: 0,
    duration: 8,
    offset: 0,
    hasAudio: true,
    volume: 1,
    x: 0,
    y: 0,
    width: 1080,
    height: 1920,
    rotation: 0,
    opacity: 1,
    animation: {},
    ...patch,
  }) as VideoObject;

describe("clip speed model", () => {
  it("scales duration cleanly and round-trips without losing length", () => {
    const base = makeVideo({ mediaDuration: 8, duration: 8 });

    const fast = withSpeed(base, 2);
    expect(fast.speed).toBe(2);
    expect(fast.duration).toBe(4);
    expect(isTrimmed(fast)).toBe(true);

    const backFromFast = withSpeed(fast, 1);
    expect(backFromFast.speed).toBeUndefined();
    expect(backFromFast.duration).toBe(8);

    const onePointFive = withSpeed(base, 1.5);
    expect(onePointFive.duration).toBe(5.3);
    expect(withSpeed(onePointFive, 1).duration).toBe(8);

    const slow = withSpeed(base, 0.5);
    expect(slow.duration).toBe(16);
    expect(withSpeed(slow, 1).duration).toBe(8);
  });

  it("clamps invalid speeds into [0.5, 2]", () => {
    const base = makeVideo();
    expect(withSpeed(base, 10).speed).toBe(2);
    expect(withSpeed(base, 0.1).speed).toBe(0.5);
  });

  it("combines speed with skips accurately", () => {
    const base = makeVideo({ mediaDuration: 10, duration: 10 });
    const skipped = withSkips(base, [[2, 4]]);
    expect(skipped.duration).toBe(8);

    const faster = withSpeed(skipped, 2);
    expect(faster.duration).toBe(4);
    expect(faster.skips).toEqual([[2, 4]]);

    const unskipped = withSkips(faster, []);
    expect(unskipped.duration).toBe(5);
    expect(unskipped.speed).toBe(2);
  });

  it("ripples following clips and design duration when speed changes", () => {
    const first = makeVideo({ id: "v1", start: 0, duration: 8, mediaDuration: 8 });
    const second = makeVideo({ id: "v2", start: 8, duration: 4, mediaDuration: 4 });
    const draft = { duration: 12, objects: [first, second] } as DesignDocument;

    applySkips(withSpeed(first, 2))(draft);
    expect(draft.objects[0]?.duration).toBe(4);
    expect(draft.objects[1]?.start).toBe(4);
    expect(draft.duration).toBe(8);
  });

  it("retimes start trim accurately at non-1x speed", () => {
    const fast = makeVideo({ start: 0, duration: 4, offset: 0, speed: 2, mediaDuration: 8 });
    const trimmed = retimeWithOffset(fast, { start: 1, duration: 3 }, 8);
    expect(trimmed.offset).toBeCloseTo(2);
    expect(trimmed.start).toBe(1);
    expect(trimmed.duration).toBe(3);

    const slow = makeVideo({ start: 0, duration: 16, offset: 0, speed: 0.5, mediaDuration: 8 });
    const trimmedSlow = retimeWithOffset(slow, { start: 2, duration: 14 }, 8);
    expect(trimmedSlow.offset).toBeCloseTo(1);
    expect(trimmedSlow.start).toBe(2);
    expect(trimmedSlow.duration).toBe(14);
  });

  it("resets speed to 1x when restoring the video", () => {
    const fast = withSpeed(makeVideo({ mediaDuration: 8, duration: 8 }), 1.5);
    const restored = restoreVideo(fast);
    expect(restored.speed).toBeUndefined();
    expect(restored.duration).toBe(8);
  });

  it("keeps the exact media offset when splitting a non-1x clip without skips", () => {
    const fast = withSpeed(makeVideo({ mediaDuration: 8, duration: 8 }), 1.5);
    const draft = { duration: fast.duration, objects: [fast] } as DesignDocument;
    splitObject("v1", 0.1, "v2")(draft);
    const second = draft.objects.find((obj) => obj.id === "v2") as VideoObject;
    expect(second.offset).toBeCloseTo(0.15, 6);
    expect(second.speed).toBe(1.5);
  });

  it("rejects speeds that would push a clip past MAX_DURATION", () => {
    const longClip = makeVideo({ start: 0, mediaDuration: 400, duration: 400 });
    expect(speedFits(longClip, 0.5)).toBe(false);
    expect(speedFits(longClip, 0.75)).toBe(true);
    expect(speedFits(longClip, 1)).toBe(true);
    expect(speedFits(longClip, 2)).toBe(true);
  });
});
