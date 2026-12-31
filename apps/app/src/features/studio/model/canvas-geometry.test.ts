import { describe, expect, it } from "vite-plus/test";

import {
  CAPTION_FRAME_PAD,
  clampCaptionDelta,
  hitObjectAt,
  resizeFromHandle,
  resolveCaptionResize,
  snapAngle,
} from "./canvas-geometry";
import type { TextObject } from "../objects/text/text-model";

const sampleText = (overrides: Partial<TextObject> = {}): TextObject => ({
  kind: "text",
  id: "t1",
  x: 100,
  y: 100,
  width: 80,
  height: 40,
  rotation: 0,
  start: 0,
  duration: 5,
  text: "hello",
  fontSize: 32,
  fontFamily: "Vazirmatn",
  color: "#ffffff",
  align: "center",
  weight: "bold",
  ...overrides,
});

describe("canvas-geometry", () => {
  it("snaps angles near 45-degree increments and preserves others", () => {
    expect(snapAngle(2)).toBe(0);
    expect(snapAngle(88)).toBe(90);
    expect(snapAngle(183)).toBe(180);
    expect(snapAngle(25)).toBe(25);
  });

  it("resizes proportionally while respecting min and max bounds", () => {
    const base = { x: 10, y: 20, width: 100, height: 50, rotation: 0 };
    const grown = resizeFromHandle(
      base,
      "bottom-right",
      100,
      50,
      20,
      300,
      true,
    );
    expect(grown).toEqual({
      x: 10,
      y: 20,
      width: 200,
      height: 100,
      rotation: 0,
    });

    const shrunk = resizeFromHandle(base, "top-left", 200, 200, 40, 300, true);
    expect(shrunk.width).toBe(40);
    expect(shrunk.height).toBe(20);
    expect(shrunk.x).toBe(70);
  });

  it("clamps caption drag delta inside canvas padding", () => {
    const box = { x: 20, y: 30, width: 100, height: 40 };
    const clamped = clampCaptionDelta(-50, 500, box, 200, 300);
    expect(clamped.dx).toBe(CAPTION_FRAME_PAD - 20);
    expect(clamped.dy).toBe(300 - CAPTION_FRAME_PAD - 70);
  });

  it("maps tight caption resize back to full object dimensions", () => {
    const result = resolveCaptionResize(
      { x: 50, y: 100, width: 200, height: 100, rotation: 0 },
      { x: 100, y: 100, width: 100, height: 50, rotation: 0 },
      { x: 150, y: 150, width: 300, height: 200, cx: 150, cy: 125 },
      "c1",
      0,
    );
    expect(result.width).toBe(600);
    expect(result.height).toBe(400);
    expect(result.x).toBe(150);
    expect(result.y).toBe(200);
  });

  it("hit-tests rotated text objects and skips timed-out objects", () => {
    const obj = sampleText({ rotation: 90 });
    expect(hitObjectAt([obj], 100, 130, true, 1, 5, null)?.id).toBe("t1");
    expect(hitObjectAt([obj], 130, 100, true, 1, 5, null)).toBeUndefined();
    expect(hitObjectAt([obj], 100, 100, true, 6, 10, null)).toBeUndefined();
  });
});
