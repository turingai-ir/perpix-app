import type {
  CaptionBase,
  LiveObjectOverride,
  ResizeHandleId,
} from "../model/canvas-geometry";
import { boundsOf, type Bounds, type Box } from "../model/snapping";
import { definitionOf, type DesignObject } from "../objects/registry";

/** What a pointer gesture on the canvas is doing, from the press to the release. */
export type GestureState =
  | {
      mode: "drag";
      pointerId: number;
      object: DesignObject;
      startX: number;
      startY: number;
      targets: Bounds[];
      moved: boolean;
      wasSelected: boolean;
      clampBox?: { x: number; y: number; width: number; height: number };
      last: LiveObjectOverride;
    }
  | {
      mode: "resize";
      pointerId: number;
      object: DesignObject;
      handle: ResizeHandleId;
      startX: number;
      startY: number;
      baseBox: Box;
      captionBase?: CaptionBase;
      targets: Bounds[];
      keepRatio: boolean;
      minSize: number;
      maxSize: number;
      last: LiveObjectOverride;
    }
  | {
      mode: "rotate";
      pointerId: number;
      object: DesignObject;
      startAngle: number;
      baseRotation: number;
      last: LiveObjectOverride;
    }
  | {
      mode: "pinch";
      pointerIds: readonly [number, number];
      object: DesignObject;
      startDist: number;
      startMid: Point;
      baseBox: Box;
      captionBase?: CaptionBase;
      targets: Bounds[];
      minSize: number;
      maxSize: number;
      last: LiveObjectOverride;
    };

type Point = { x: number; y: number };
type Resize = Extract<GestureState, { mode: "resize" }>;

export const initialOverride = (object: DesignObject): LiveObjectOverride => ({
  id: object.id,
  x: object.x,
  y: object.y,
  width: object.width,
  height: object.height,
  rotation: object.rotation,
});

export const startRotate = (
  selected: DesignObject,
  pt: Point,
  pointerId: number,
): GestureState => ({
  mode: "rotate",
  pointerId,
  object: selected,
  startAngle:
    (Math.atan2(pt.y - selected.y, pt.x - selected.x) * 180) / Math.PI,
  baseRotation: selected.rotation,
  last: initialOverride(selected),
});

function resolveScaleBounds(
  target: DesignObject,
  objects: readonly DesignObject[],
  canvasWidth: number,
  tight: { x: number; y: number; width: number; height: number } | null,
) {
  const rules = definitionOf(target).transform;
  if (target.kind === "caption" && tight) {
    const minObjectWidth = Math.max(rules.minSize, canvasWidth * 0.45);
    const maxObjectWidth = canvasWidth * 1.6;
    return {
      baseBox: { ...tight, rotation: 0 },
      captionBase: {
        x: target.x,
        y: target.y,
        width: target.width,
        height: target.height,
        cx: tight.x + tight.width / 2,
        cy: tight.y + tight.height / 2,
      },
      targets: objects.filter((o) => o.id !== target.id).map(boundsOf),
      keepRatio: true,
      minSize: tight.width * (minObjectWidth / target.width),
      maxSize: tight.width * (maxObjectWidth / target.width),
    };
  }
  return {
    baseBox: {
      x: target.x - target.width / 2,
      y: target.y - target.height / 2,
      width: target.width,
      height: target.height,
      rotation: target.rotation,
    },
    captionBase: undefined,
    targets: objects.filter((o) => o.id !== target.id).map(boundsOf),
    keepRatio: rules.keepRatio,
    minSize: rules.minSize,
    maxSize: Infinity,
  };
}

/**
 * A resize from `handle`. A caption is resized by its text block (`tight`, when it has one), so the frame the user
 * sees is the frame that moves, within what a caption's width may be.
 */
export function startResize(
  selected: DesignObject,
  handle: ResizeHandleId,
  pt: Point,
  objects: readonly DesignObject[],
  canvasWidth: number,
  tight: { x: number; y: number; width: number; height: number } | null,
  pointerId: number,
): Resize {
  const resolved = resolveScaleBounds(selected, objects, canvasWidth, tight);
  return {
    mode: "resize",
    pointerId,
    object: selected,
    handle,
    startX: pt.x,
    startY: pt.y,
    last: initialOverride(selected),
    ...resolved,
  };
}

/**
 * Starts a two-finger pinch gesture to resize and reposition `target` from `live` (the object's current transform).
 */
export function startPinch(
  target: DesignObject,
  live: DesignObject,
  p1: Point,
  p2: Point,
  pointerIds: readonly [number, number],
  objects: readonly DesignObject[],
  canvasWidth: number,
  tight: { x: number; y: number; width: number; height: number } | null,
): Extract<GestureState, { mode: "pinch" }> {
  const resolved = resolveScaleBounds(live, objects, canvasWidth, tight);
  return {
    mode: "pinch",
    pointerIds,
    object: target,
    startDist: Math.max(Math.hypot(p2.x - p1.x, p2.y - p1.y), 1),
    startMid: { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 },
    baseBox: resolved.baseBox,
    captionBase: resolved.captionBase,
    targets: resolved.targets,
    minSize: resolved.minSize,
    maxSize: resolved.maxSize,
    last: initialOverride(live),
  };
}
