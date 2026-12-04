import { useEffect, type RefObject } from "react";
import type Konva from "konva";

import type { DesignObject } from "../objects/registry";

/**
 * Keeps a node as a bitmap, so moving it is one blit and not a redraw of its vector shape on every frame.
 * Where an object is, how it is turned, when it is on and how it fades do not change how it looks; anything else does, and renews the bitmap.
 */
export function useBitmapCache(
  node: RefObject<Konva.Group | null>,
  object: DesignObject,
  pixelRatio: number,
  /** False for a picture that changes every frame (a video): a bitmap of it would only be out of date. */
  enabled = true,
) {
  const {
    x: _x,
    y: _y,
    rotation: _rotation,
    start: _start,
    duration: _duration,
    opacity: _opacity,
    animation: _animation,
    ...look
  } = object;
  const appearance = JSON.stringify(look);

  useEffect(() => {
    const group = node.current;
    if (!group) return;
    group.clearCache();
    if (!enabled) return;
    group.cache({ pixelRatio });
    group.getLayer()?.batchDraw();
  }, [node, appearance, pixelRatio, enabled]);
}
