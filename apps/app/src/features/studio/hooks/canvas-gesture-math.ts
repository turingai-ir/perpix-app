import {
  DRAG_THRESHOLD,
  clampCaptionDelta,
  resizeFromHandle,
  resolveCaptionResize,
  snapAngle,
  type CaptionBase,
  type LiveObjectOverride,
} from "../model/canvas-geometry";
import {
  boundsOf,
  snapBounds,
  snapResize,
  type Bounds,
  type Guide,
} from "../model/snapping";
import type { DesignObject } from "../objects/registry";
import type { GestureState } from "./canvas-gesture-state";

interface Point {
  x: number;
  y: number;
}

interface CanvasBounds {
  width: number;
  height: number;
}

const toOverride = (
  object: DesignObject,
  box: Parameters<typeof resolveCaptionResize>[0],
  baseBox: Parameters<typeof resolveCaptionResize>[1],
  captionBase: CaptionBase | undefined,
): LiveObjectOverride =>
  captionBase
    ? resolveCaptionResize(box, baseBox, captionBase, object.id, object.rotation)
    : {
        id: object.id,
        x: box.x + box.width / 2,
        y: box.y + box.height / 2,
        width: box.width,
        height: box.height,
        rotation: object.rotation,
      };

/** Computes the next live box and snap guides for a two-finger pinch gesture. */
export function applyPinchMove(
  g: Extract<GestureState, { mode: "pinch" }>,
  p1: Point,
  p2: Point,
  canvas: CanvasBounds,
  threshold: number,
): { next: LiveObjectOverride; guides: Guide[] } {
  const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
  const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
  const ratio = g.baseBox.width / Math.max(g.baseBox.height, 1);
  const rawWidth = Math.min(
    Math.max(g.baseBox.width * (dist / g.startDist), g.minSize),
    g.maxSize,
  );
  const rawHeight = rawWidth / ratio;
  const cx = Math.min(
    Math.max(g.baseBox.x + g.baseBox.width / 2 + (mid.x - g.startMid.x), 0),
    canvas.width,
  );
  const cy = Math.min(
    Math.max(g.baseBox.y + g.baseBox.height / 2 + (mid.y - g.startMid.y), 0),
    canvas.height,
  );
  const movingBounds: Bounds = {
    left: cx - rawWidth / 2,
    right: cx + rawWidth / 2,
    top: cy - rawHeight / 2,
    bottom: cy + rawHeight / 2,
  };
  const snapped = snapBounds(movingBounds, g.targets, canvas, threshold);
  const snappedBox = {
    x: movingBounds.left + snapped.dx,
    y: movingBounds.top + snapped.dy,
    width: rawWidth,
    height: rawHeight,
    rotation: g.baseBox.rotation,
  };
  return {
    next: toOverride(g.object, snappedBox, g.baseBox, g.captionBase),
    guides: snapped.guides,
  };
}

/** Computes the next live box and snap guides for a drag gesture; `null` while still inside drag threshold. */
export function applyDragMove(
  g: Extract<GestureState, { mode: "drag" }>,
  pt: Point,
  canvas: CanvasBounds,
  scale: number,
  threshold: number,
): { next: LiveObjectOverride; guides: Guide[] } | null {
  let dx = pt.x - g.startX;
  let dy = pt.y - g.startY;
  if (!g.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD / scale) return null;
  if (g.clampBox) {
    ({ dx, dy } = clampCaptionDelta(
      dx,
      dy,
      g.clampBox,
      canvas.width,
      canvas.height,
    ));
  }
  const rawX = g.object.x + dx;
  const rawY = g.object.y + dy;
  const movingBounds = g.clampBox
    ? {
        left: g.clampBox.x + dx,
        right: g.clampBox.x + dx + g.clampBox.width,
        top: g.clampBox.y + dy,
        bottom: g.clampBox.y + dy + g.clampBox.height,
      }
    : boundsOf({ ...g.object, x: rawX, y: rawY });
  const snapped = snapBounds(movingBounds, g.targets, canvas, threshold);
  return {
    next: { ...g.last, x: rawX + snapped.dx, y: rawY + snapped.dy },
    guides: snapped.guides,
  };
}

/** Computes the snapped angle override for a rotate gesture. */
export function applyRotateMove(
  g: Extract<GestureState, { mode: "rotate" }>,
  pt: Point,
): LiveObjectOverride {
  const angle =
    (Math.atan2(pt.y - g.object.y, pt.x - g.object.x) * 180) / Math.PI;
  return {
    ...g.last,
    rotation: snapAngle(g.baseRotation + (angle - g.startAngle)),
  };
}

/** Computes the snapped box override and guides for a handle resize gesture. */
export function applyResizeMove(
  g: Extract<GestureState, { mode: "resize" }>,
  pt: Point,
  canvas: CanvasBounds,
  threshold: number,
): { next: LiveObjectOverride; guides: Guide[] } {
  const raw = resizeFromHandle(
    g.baseBox,
    g.handle,
    pt.x - g.startX,
    pt.y - g.startY,
    g.minSize,
    g.maxSize,
    g.keepRatio,
  );
  const snapped = snapResize(
    g.baseBox,
    raw,
    g.keepRatio,
    g.targets,
    canvas,
    threshold,
  );
  return {
    next: toOverride(g.object, snapped.box, g.baseBox, g.captionBase),
    guides: snapped.guides,
  };
}

/** Returns true when the gesture moved, resized, or rotated the object from its original state. */
export const overrideChanged = (
  object: DesignObject,
  last: LiveObjectOverride,
): boolean =>
  last.x !== object.x ||
  last.y !== object.y ||
  last.width !== object.width ||
  last.height !== object.height ||
  last.rotation !== object.rotation;
