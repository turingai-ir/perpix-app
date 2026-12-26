import { describe, expect, it } from "vite-plus/test";

import type { DesignObject } from "../objects/registry";
import {
  applyDragMove,
  applyRotateMove,
  overrideChanged,
} from "./canvas-gesture-math";

const rectObject = {
  id: "obj-1",
  kind: "text",
  x: 500,
  y: 500,
  width: 200,
  height: 100,
  rotation: 0,
  start: 0,
  duration: 5,
  opacity: 1,
} as unknown as DesignObject;

describe("canvas-gesture-math", () => {
  it("ignores drag movement below the threshold", () => {
    const result = applyDragMove(
      {
        mode: "drag",
        pointerId: 1,
        object: rectObject,
        startX: 100,
        startY: 100,
        targets: [],
        moved: false,
        wasSelected: true,
        last: { id: "obj-1", x: 500, y: 500, width: 200, height: 100, rotation: 0 },
      },
      { x: 101, y: 101 },
      { width: 1080, height: 1920 },
      1,
      8,
    );
    expect(result).toBeNull();
  });

  it("moves object once past drag threshold and tracks changed override", () => {
    const result = applyDragMove(
      {
        mode: "drag",
        pointerId: 1,
        object: rectObject,
        startX: 100,
        startY: 100,
        targets: [],
        moved: false,
        wasSelected: true,
        last: { id: "obj-1", x: 500, y: 500, width: 200, height: 100, rotation: 0 },
      },
      { x: 200, y: 150 },
      { width: 1080, height: 1920 },
      1,
      8,
    );
    expect(result).not.toBeNull();
    expect(result!.next.x).toBe(600);
    expect(result!.next.y).toBe(550);
    expect(overrideChanged(rectObject, result!.next)).toBe(true);
    expect(
      overrideChanged(rectObject, {
        id: "obj-1",
        x: 500,
        y: 500,
        width: 200,
        height: 100,
        rotation: 0,
      }),
    ).toBe(false);
  });

  it("rotates cleanly relative to start angle", () => {
    const next = applyRotateMove(
      {
        mode: "rotate",
        pointerId: 1,
        object: rectObject,
        startAngle: 0,
        baseRotation: 0,
        last: { id: "obj-1", x: 500, y: 500, width: 200, height: 100, rotation: 0 },
      },
      { x: 500, y: 600 },
    );
    expect(next.rotation).toBe(90);
  });
});
