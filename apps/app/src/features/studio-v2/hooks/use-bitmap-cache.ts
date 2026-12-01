import { useEffect, type RefObject } from "react";
import type Konva from "konva";

import type { DesignObject } from "../objects/registry";

/**
 * Keeps a node as a bitmap, so moving it is one blit and not a redraw of its vector shape on every frame.
 * Where an object is and how it is turned do not change how it looks; anything else does, and renews the bitmap.
 */
export function useBitmapCache(
  node: RefObject<Konva.Group | null>,
  object: DesignObject,
  pixelRatio: number,
) {
  const { x: _x, y: _y, rotation: _rotation, ...look } = object;
  const appearance = JSON.stringify(look);

  useEffect(() => {
    const group = node.current;
    if (!group) return;
    group.clearCache();
    group.cache({ pixelRatio });
    group.getLayer()?.batchDraw();
  }, [node, appearance, pixelRatio]);
}
