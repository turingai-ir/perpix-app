import { useLayoutEffect, useMemo, useRef } from "react";

import type { DesignDocument } from "../model/document";
import {
  boundsOf,
  snapBounds,
  snapResize,
  type Box,
  type Bounds,
} from "../model/snapping";
import type { TransformRules } from "../objects/base";
import type { DesignObject } from "../objects/registry";
import type { ObjectController } from "../components/object-node";
import type { SnapGuidesHandle } from "../components/snap-guides";

/** How close, in screen pixels, a dragged object has to come to a line for it to lock on. */
const SNAP_DISTANCE = 6;

interface Input {
  width: number;
  height: number;
  objects: DesignDocument["objects"];
  scale: number;
  /** Where the paper starts on the stage, in screen pixels. */
  offset: { x: number; y: number };
  rules: TransformRules | undefined;
  onSelect: (id: string | null) => void;
  onObjectChange: (object: DesignObject) => void;
}

/** Moving and resizing lock to the canvas and to the other objects, and show what they locked to. */
export function useCanvasSnapping({
  width,
  height,
  objects,
  scale,
  offset,
  rules,
  onSelect,
  onObjectChange,
}: Input) {
  const guides = useRef<SnapGuidesHandle>(null);
  // What the object being moved can lock to. It does not change during a gesture, so it is worked out once at
  // the start of it, not on every frame.
  const targets = useRef<Bounds[]>([]);

  const beginGesture = (id: string) => {
    targets.current = objects.filter((other) => other.id !== id).map(boundsOf);
  };
  const endGesture = () => guides.current?.show([]);

  const snap = (object: DesignObject, position: { x: number; y: number }) => {
    const result = snapBounds(
      boundsOf({ ...object, ...position }),
      targets.current,
      { width, height },
      SNAP_DISTANCE / scale,
    );
    guides.current?.show(result.guides);
    return { x: position.x + result.dx, y: position.y + result.dy };
  };

  // The transformer works in the stage's pixels, which start beyond the paper, and the lines are in canvas
  // pixels, so the box is converted both ways.
  const snapResizeBox = (previous: Box, next: Box): Box => {
    const minimum = (rules?.minSize ?? 0) * scale;
    if (next.width < minimum || next.height < minimum) return previous;
    const toCanvas = (box: Box): Box => ({
      ...box,
      x: (box.x - offset.x) / scale,
      y: (box.y - offset.y) / scale,
      width: box.width / scale,
      height: box.height / scale,
    });
    const result = snapResize(
      toCanvas(previous),
      toCanvas(next),
      rules?.keepRatio ?? true,
      targets.current,
      { width, height },
      SNAP_DISTANCE / scale,
    );
    guides.current?.show(result.guides);
    const { box } = result;
    return {
      ...box,
      x: box.x * scale + offset.x,
      y: box.y * scale + offset.y,
      width: box.width * scale,
      height: box.height * scale,
    };
  };

  // The frames get one controller for good, which reads the latest of what it needs: a frame handed new functions
  // on every render would have to render every time, with the editor, for every object on the canvas.
  const latest = useRef({ onSelect, onObjectChange, snap, beginGesture });
  useLayoutEffect(() => {
    latest.current = { onSelect, onObjectChange, snap, beginGesture };
  });
  const controller = useMemo<ObjectController>(
    () => ({
      select: (id) => latest.current.onSelect(id),
      change: (object) => latest.current.onObjectChange(object),
      moveStart: (id) => latest.current.beginGesture(id),
      move: (object, position) => latest.current.snap(object, position),
      moveEnd: () => guides.current?.show([]),
    }),
    [],
  );

  return { guides, controller, beginGesture, endGesture, snapResizeBox };
}
