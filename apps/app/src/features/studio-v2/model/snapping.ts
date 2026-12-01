import type { BaseObject, CanvasSize } from "../objects/base";

/** The box an object covers on the canvas, turned or not, in canvas pixels. */
export interface Bounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** A line the dragged object has locked to: `x` is a vertical line at that x, `y` a horizontal one. */
export interface Guide {
  axis: "x" | "y";
  position: number;
}

export interface Snap {
  /** How far to move the object so it sits on the lines. */
  dx: number;
  dy: number;
  guides: Guide[];
}

type Placed = Pick<BaseObject, "x" | "y" | "width" | "height" | "rotation">;

/** The box that holds an object once it is turned about its centre. */
export const boundsOf = ({ x, y, width, height, rotation }: Placed): Bounds => {
  const angle = (rotation * Math.PI) / 180;
  const halfWidth =
    (Math.abs(width * Math.cos(angle)) + Math.abs(height * Math.sin(angle))) /
    2;
  const halfHeight =
    (Math.abs(width * Math.sin(angle)) + Math.abs(height * Math.cos(angle))) /
    2;
  return {
    left: x - halfWidth,
    right: x + halfWidth,
    top: y - halfHeight,
    bottom: y + halfHeight,
  };
};

/** The lines a box can lock to: its two edges and its middle, on each axis. */
const linesOf = (bounds: Bounds, axis: "x" | "y"): number[] =>
  axis === "x"
    ? [bounds.left, (bounds.left + bounds.right) / 2, bounds.right]
    : [bounds.top, (bounds.top + bounds.bottom) / 2, bounds.bottom];

const canvasBounds = ({ width, height }: CanvasSize): Bounds => ({
  left: 0,
  right: width,
  top: 0,
  bottom: height,
});

/** The closest pairing of one of `own` lines with one of `targets` that is within `threshold`, if any. */
const closest = (own: number[], targets: number[], threshold: number) => {
  let best: { delta: number; position: number } | undefined;
  for (const line of own) {
    for (const target of targets) {
      const delta = target - line;
      if (
        Math.abs(delta) <= threshold &&
        (!best || Math.abs(delta) < Math.abs(best.delta))
      ) {
        best = { delta, position: target };
      }
    }
  }
  return best;
};

/**
 * Where a dragged box locks to: the canvas's edges and middle, and the edges and middles of the other objects.
 * Each axis snaps on its own to the closest line within `threshold`, and says which line it locked to so the
 * editor can draw it.
 */
export const snapBounds = (
  moving: Bounds,
  others: readonly Bounds[],
  canvas: CanvasSize,
  threshold: number,
): Snap => {
  const targets = [canvasBounds(canvas), ...others];
  const guides: Guide[] = [];
  const delta = { x: 0, y: 0 };

  for (const axis of ["x", "y"] as const) {
    const best = closest(
      linesOf(moving, axis),
      targets.flatMap((bounds) => linesOf(bounds, axis)),
      threshold,
    );
    if (best) {
      delta[axis] = best.delta;
      guides.push({ axis, position: best.position });
    }
  }

  // Lines of other objects that line up with the same snapped box are guides too, not only the one chosen.
  return {
    dx: delta.x,
    dy: delta.y,
    guides: withAligned(guides, moving, delta, targets),
  };
};

const EPSILON = 0.5;

/** Every target line the box sits on after the move, so two things aligned at once both show. */
const withAligned = (
  chosen: Guide[],
  moving: Bounds,
  delta: { x: number; y: number },
  targets: readonly Bounds[],
): Guide[] => {
  const found = [...chosen];
  for (const axis of ["x", "y"] as const) {
    if (!chosen.some((guide) => guide.axis === axis)) continue;
    const moved = linesOf(moving, axis).map((line) => line + delta[axis]);
    for (const line of targets.flatMap((bounds) => linesOf(bounds, axis))) {
      const onIt = moved.some((own) => Math.abs(own - line) <= EPSILON);
      const known = found.some(
        (guide) =>
          guide.axis === axis && Math.abs(guide.position - line) <= EPSILON,
      );
      if (onIt && !known) found.push({ axis, position: line });
    }
  }
  return found;
};
