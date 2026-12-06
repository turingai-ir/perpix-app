import { useEffect, type RefObject } from "react";
import type Konva from "konva";

/**
 * The timeline's canvases are only as wide as the view, whatever the length of the design: a canvas tens of
 * thousands of pixels across is slow to scroll and more than a phone can hold. The scroller still scrolls, and
 * each canvas is moved along the timeline by the same amount, so what is drawn at a time keeps its place.
 */
export function useStageScroll(
  scroller: RefObject<HTMLDivElement | null>,
  stages: readonly RefObject<Konva.Stage | null>[],
  /** What makes the stages new or the scroll longer: they are moved again. */
  ...changes: readonly unknown[]
) {
  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    const move = () => {
      for (const { current: stage } of stages) {
        if (!stage || stage.x() === -element.scrollLeft) continue;
        stage.x(-element.scrollLeft);
        stage.batchDraw();
      }
    };
    move();
    element.addEventListener("scroll", move, { passive: true });
    return () => element.removeEventListener("scroll", move);
    // The stages are refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scroller, ...changes]);
}
