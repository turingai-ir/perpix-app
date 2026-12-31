import type { RefObject } from "react";

/** How near the edge of the view, in pixels, something carried makes the timeline scroll. */
const EDGE = 40;
/** The most it scrolls in one frame, right at the edge. */
const FASTEST = 10;

/** How far to scroll this frame for a pointer at `x` that was pressed at `from`: only the way it was carried. */
export const edgeStep = (
  x: number,
  from: number,
  { left, right }: { left: number; right: number },
) => {
  const over = x < from ? x - (left + EDGE) : x - (right - EDGE);
  const outward = x < from ? over < 0 : over > 0;
  if (!outward || x === from) return 0;
  return Math.max(-1, Math.min(1, over / EDGE)) * FASTEST;
};

/**
 * Scrolls the timeline while something is held at its edge, also when the pointer rests there: a finger at the edge
 * of a phone has nowhere left to go. `onScroll` is told how far, to bring along what is carried.
 */
export function followEdge(
  scroller: RefObject<HTMLDivElement | null>,
  from: number,
  onScroll: (by: number) => void,
) {
  let x = from;
  let frame = 0;
  const step = () => {
    frame = 0;
    const view = scroller.current;
    if (!view) return;
    const by = edgeStep(x, from, view.getBoundingClientRect());
    if (by === 0) return;
    const before = view.scrollLeft;
    view.scrollLeft = before + by;
    // The end may still move out as the timeline grows under what is carried, so it keeps trying.
    onScroll(view.scrollLeft - before);
    frame = requestAnimationFrame(step);
  };
  return {
    moveTo: (clientX: number) => {
      x = clientX;
      if (frame === 0) frame = requestAnimationFrame(step);
    },
    stop: () => cancelAnimationFrame(frame),
  };
}
