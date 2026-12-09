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
      object: DesignObject;
      startAngle: number;
      baseRotation: number;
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
): GestureState => ({
  mode: "rotate",
  object: selected,
  startAngle:
    (Math.atan2(pt.y - selected.y, pt.x - selected.x) * 180) / Math.PI,
  baseRotation: selected.rotation,
  last: initialOverride(selected),
});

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
): Resize {
  const rules = definitionOf(selected).transform;
  const base = {
    mode: "resize" as const,
    object: selected,
    handle,
    startX: pt.x,
    startY: pt.y,
    last: initialOverride(selected),
  };
  if (selected.kind === "caption" && tight) {
    const minObjectWidth = Math.max(rules.minSize, canvasWidth * 0.45);
    const maxObjectWidth = canvasWidth * 1.6;
    return {
      ...base,
      baseBox: { ...tight, rotation: 0 },
      captionBase: {
        x: selected.x,
        y: selected.y,
        width: selected.width,
        height: selected.height,
        cx: tight.x + tight.width / 2,
        cy: tight.y + tight.height / 2,
      },
      targets: [],
      keepRatio: true,
      minSize: tight.width * (minObjectWidth / selected.width),
      maxSize: tight.width * (maxObjectWidth / selected.width),
    };
  }
  return {
    ...base,
    baseBox: {
      x: selected.x - selected.width / 2,
      y: selected.y - selected.height / 2,
      width: selected.width,
      height: selected.height,
      rotation: selected.rotation,
    },
    targets: objects.filter((o) => o.id !== selected.id).map(boundsOf),
    keepRatio: rules.keepRatio,
    minSize: rules.minSize,
    maxSize: Infinity,
  };
}
