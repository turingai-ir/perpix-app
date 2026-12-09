import { describe, expect, it } from "vite-plus/test";
import { normalizeTemplate } from "@perpix/caption-renderer";

import { BASE_DEFAULTS } from "../objects/base";
import type { CaptionObject } from "../objects/caption/caption-model";
import type { DesignObject } from "../objects/design-object";
import type { TextObject } from "../objects/text/text-model";
import type { VideoObject } from "../objects/video/video-model";
import { resolveDockContext } from "./dock-context";

const video = (
  id: string,
  start = 0,
  duration = 5,
  hasAudio = true,
): VideoObject => ({
  id,
  kind: "video",
  source: { kind: "local", name: `${id}.mp4`, size: 100, lastModified: 1 },
  mediaId: id,
  mediaDuration: duration,
  offset: 0,
  hasAudio,
  volume: 1,
  x: 540,
  y: 960,
  width: 1080,
  height: 1920,
  rotation: 0,
  ...BASE_DEFAULTS,
  start,
  duration,
});

const caption = (
  id: string,
  videoId: string,
  start = 0,
  duration = 5,
): CaptionObject => ({
  id,
  kind: "caption",
  videoId,
  offset: 0,
  words: [{ text: "سلام", startMs: 100, endMs: 400 }],
  template: normalizeTemplate(undefined),
  x: 540,
  y: 960,
  width: 1080,
  height: 1920,
  rotation: 0,
  ...BASE_DEFAULTS,
  start,
  duration,
});

const text = (id: string, start = 0, duration = 5): TextObject => ({
  id,
  kind: "text",
  text: "تیتر",
  fontSize: 48,
  color: "#ffffff",
  x: 540,
  y: 400,
  width: 400,
  height: 100,
  rotation: 0,
  ...BASE_DEFAULTS,
  start,
  duration,
});

describe("resolveDockContext", () => {
  it("returns empty when the design has no objects", () => {
    expect(resolveDockContext([], null, 0)).toEqual({
      mode: "empty",
      activeVideo: null,
      activeCaption: null,
      selected: undefined,
      targetObject: null,
    });
  });

  it("resolves an uncaptioned video at the playhead even when nothing is selected", () => {
    const v1 = video("v1", 0, 5);
    const result = resolveDockContext([v1], null, 2);
    expect(result.mode).toBe("video-uncaptioned");
    expect(result.activeVideo).toBe(v1);
    expect(result.activeCaption).toBeNull();
    expect(result.targetObject).toBe(v1);
  });

  it("switches context between captioned and uncaptioned videos as playhead moves with no selection", () => {
    const v1 = video("v1", 0, 5);
    const c1 = caption("c1", "v1", 0, 5);
    const v2 = video("v2", 5, 5);
    const objects: DesignObject[] = [v1, c1, v2];

    const atFirst = resolveDockContext(objects, null, 2);
    expect(atFirst.mode).toBe("captioned");
    expect(atFirst.activeVideo).toBe(v1);
    expect(atFirst.activeCaption).toBe(c1);

    const atSecond = resolveDockContext(objects, null, 6);
    expect(atSecond.mode).toBe("video-uncaptioned");
    expect(atSecond.activeVideo).toBe(v2);
    expect(atSecond.activeCaption).toBeNull();
  });

  it("judges what is on at the playhead by the design's length, not by the last clip's end", () => {
    const v1 = video("v1", 0, 5);
    const v2 = video("v2", 5, 5);
    // At 5 s the first clip has ended and the second has begun, in a design that runs to 12 s.
    expect(resolveDockContext([v1, v2], null, 5, 12).activeVideo).toBe(v2);
    // The first clip is the last instant of a design that ends where it does.
    expect(resolveDockContext([v1], null, 5, 5).activeVideo).toBe(v1);
  });

  it("resolves parent video and caption when a linked caption is selected", () => {
    const v1 = video("v1", 0, 5);
    const c1 = caption("c1", "v1", 0, 5);
    const result = resolveDockContext([v1, c1], "c1", 2);
    expect(result.mode).toBe("captioned");
    expect(result.selected).toBe(c1);
    expect(result.activeVideo).toBe(v1);
    expect(result.activeCaption).toBe(c1);
    expect(result.targetObject).toBe(v1);
  });

  it("resolves object mode targeting the selected text instead of the underlying video", () => {
    const v1 = video("v1", 0, 5);
    const c1 = caption("c1", "v1", 0, 5);
    const t1 = text("t1", 1, 3);
    const result = resolveDockContext([v1, c1, t1], "t1", 2);
    expect(result.mode).toBe("object");
    expect(result.selected).toBe(t1);
    expect(result.targetObject).toBe(t1);
    expect(result.activeVideo).toBe(v1);
    expect(result.activeCaption).toBe(c1);
  });
});
