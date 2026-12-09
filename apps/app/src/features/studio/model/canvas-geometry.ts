import { isLinked } from "./caption-link";
import type { Box } from "./snapping";
import { isVisibleAt } from "./timeline";
import type { CaptionObject } from "../objects/caption/caption-model";
import type { DesignObject } from "../objects/registry";

/** The place an object is dragged, resized or turned to while the gesture is still going on. */
export interface LiveObjectOverride {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

export const SELECTION_COLOR = "#3b82f6";
export const SNAP_DISTANCE = 6;
export const DRAG_THRESHOLD = 3;
export const CAPTION_FRAME_PAD = 8;
export const CAPTION_HIT_PAD = 10;

const ROTATION_SNAPS = [0, 45, 90, 135, 180, 225, 270, 315];
const ROTATION_SNAP_TOLERANCE = 5;

export type HandleId =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right"
  | "top-center"
  | "bottom-center"
  | "middle-left"
  | "middle-right"
  | "rotate";

export type ResizeHandleId = Exclude<HandleId, "rotate">;

export interface CaptionBase {
  x: number;
  y: number;
  width: number;
  height: number;
  cx: number;
  cy: number;
}

/** Where a caption's text block is on the canvas at `time`; the painter knows, so the caller hands it in. */
export type CaptionBoxOf = (
  caption: CaptionObject,
  time: number,
) => { x: number; y: number; width: number; height: number } | null;

/** Hit-tests visible caption objects using their tight rendered text block box. */
export const hitCaptionAt = (
  objects: readonly DesignObject[],
  cx: number,
  cy: number,
  timed: boolean,
  time: number,
  duration: number,
  editingId: string | null | undefined,
  captionBoxOf: CaptionBoxOf,
): {
  object: CaptionObject;
  box: { x: number; y: number; width: number; height: number };
} | null => {
  for (let i = objects.length - 1; i >= 0; i -= 1) {
    const object = objects[i];
    if (!object || object.kind !== "caption" || object.id === editingId) {
      continue;
    }
    if (timed && !isVisibleAt(object, time, duration)) continue;
    const box = captionBoxOf(object, time);
    if (!box) continue;
    if (
      cx >= box.x - CAPTION_HIT_PAD &&
      cx <= box.x + box.width + CAPTION_HIT_PAD &&
      cy >= box.y - CAPTION_HIT_PAD &&
      cy <= box.y + box.height + CAPTION_HIT_PAD
    ) {
      return { object, box };
    }
  }
  return null;
};

/** Hit-tests non-linked design objects in top-to-bottom z-order, accounting for rotation. */
export const hitObjectAt = (
  objects: readonly DesignObject[],
  cx: number,
  cy: number,
  timed: boolean,
  time: number,
  duration: number,
  editingTextId: string | null | undefined,
): DesignObject | undefined => {
  for (let i = objects.length - 1; i >= 0; i -= 1) {
    const object = objects[i];
    if (!object || isLinked(object) || object.id === editingTextId) continue;
    if (timed && !isVisibleAt(object, time, duration)) continue;
    const rad = (-object.rotation * Math.PI) / 180;
    const dx = cx - object.x;
    const dy = cy - object.y;
    const lx = dx * Math.cos(rad) - dy * Math.sin(rad);
    const ly = dx * Math.sin(rad) + dy * Math.cos(rad);
    if (Math.abs(lx) <= object.width / 2 && Math.abs(ly) <= object.height / 2) {
      return object;
    }
  }
  return undefined;
};

/** Snaps an angle in degrees to nearby 45-degree increments within tolerance. */
export const snapAngle = (deg: number): number => {
  const norm = ((deg % 360) + 360) % 360;
  for (const snap of ROTATION_SNAPS) {
    if (Math.abs(norm - snap) <= ROTATION_SNAP_TOLERANCE) return snap;
  }
  return deg;
};

/** Computes a resized bounding box from a handle drag, respecting min/max size and aspect ratio. */
export const resizeFromHandle = (
  base: Box,
  handle: ResizeHandleId,
  dx: number,
  dy: number,
  minSize: number,
  maxSize: number,
  keepRatio: boolean,
): Box => {
  let left = base.x;
  let top = base.y;
  let right = base.x + base.width;
  let bottom = base.y + base.height;

  if (handle.includes("left")) left = Math.min(left + dx, right - minSize);
  if (handle.includes("right")) right = Math.max(right + dx, left + minSize);
  if (handle.includes("top")) top = Math.min(top + dy, bottom - minSize);
  if (handle.includes("bottom")) bottom = Math.max(bottom + dy, top + minSize);

  let width = Math.min(maxSize, right - left);
  let height = Math.min(maxSize, bottom - top);
  if (keepRatio && base.width > 0 && base.height > 0) {
    const ratio = base.width / base.height;
    if (width / height > ratio) width = height * ratio;
    else height = width / ratio;
    if (width < minSize) {
      width = minSize;
      height = width / ratio;
    }
    if (width > maxSize) {
      width = maxSize;
      height = width / ratio;
    }
    if (handle.includes("left")) left = right - width;
    if (handle.includes("top")) top = bottom - height;
  } else {
    if (handle.includes("left")) left = right - width;
    if (handle.includes("top")) top = bottom - height;
  }
  return { x: left, y: top, width, height, rotation: base.rotation };
};

/** Clamps a caption drag delta so its tight text block stays within canvas padding. */
export const clampCaptionDelta = (
  dx: number,
  dy: number,
  clampBox: { x: number; y: number; width: number; height: number },
  canvasWidth: number,
  canvasHeight: number,
): { dx: number; dy: number } => {
  const minDx = CAPTION_FRAME_PAD - clampBox.x;
  const maxDx = canvasWidth - CAPTION_FRAME_PAD - (clampBox.x + clampBox.width);
  const minDy = CAPTION_FRAME_PAD - clampBox.y;
  const maxDy =
    canvasHeight - CAPTION_FRAME_PAD - (clampBox.y + clampBox.height);
  return {
    dx:
      minDx <= maxDx
        ? Math.min(Math.max(dx, minDx), maxDx)
        : (minDx + maxDx) / 2,
    dy:
      minDy <= maxDy
        ? Math.min(Math.max(dy, minDy), maxDy)
        : (minDy + maxDy) / 2,
  };
};

/** Maps a resized tight caption block back to the full CaptionObject transform. */
export const resolveCaptionResize = (
  snappedBox: Box,
  baseBox: Box,
  captionBase: CaptionBase,
  objectId: string,
  rotation: number,
): LiveObjectOverride => {
  const r = snappedBox.width / baseBox.width;
  const newCx = snappedBox.x + snappedBox.width / 2;
  const newCy = snappedBox.y + snappedBox.height / 2;
  return {
    id: objectId,
    x: newCx - (captionBase.cx - captionBase.x) * r,
    y: newCy - (captionBase.cy - captionBase.y) * r,
    width: captionBase.width * r,
    height: captionBase.height * r,
    rotation,
  };
};

/** Computes the active selection frame box (tight block for captions, full box for other objects). */
export const activeSelectionBox = (
  selected: DesignObject | undefined,
  selectedVisible: boolean,
  editingTextId: string | null | undefined,
  liveBox: LiveObjectOverride | null,
  clockTime: number,
  captionBoxOf: CaptionBoxOf,
): {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
} | null => {
  if (!selected || !selectedVisible || selected.id === editingTextId) {
    return null;
  }
  const base = liveBox && liveBox.id === selected.id ? liveBox : selected;
  if (selected.kind !== "caption") return base;
  const tight = captionBoxOf(selected, clockTime);
  if (!tight) return null;
  const r = base.width / selected.width;
  const cx = base.x + (tight.x + tight.width / 2 - selected.x) * r;
  const cy = base.y + (tight.y + tight.height / 2 - selected.y) * r;
  return {
    x: cx,
    y: cy,
    width: tight.width * r,
    height: tight.height * r,
    rotation: base.rotation,
  };
};
