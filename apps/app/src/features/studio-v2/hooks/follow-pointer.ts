import type { RefObject } from "react";
import type Konva from "konva";

import { holdPageCursor } from "../components/stage-cursor";
import { PAD } from "../model/timeline-style";
import type { TimelineLatest } from "./timeline-latest";

/**
 * Follows the pointer across the window until it is released, so a drag survives leaving the canvas. Returns
 * what turns a pointer's `clientX` into a time, or nothing if there is no stage.
 */
export function followPointer(
  latest: RefObject<TimelineLatest>,
  stage: Konva.Stage | null,
  onMove: (time: number, event: PointerEvent) => void,
  onEnd?: () => void,
) {
  if (!stage) return;
  const left = stage.container().getBoundingClientRect().left;
  // The canvas is as wide as the view and moves along the timeline: how far it has is the stage's offset.
  const timeAt = (clientX: number) =>
    (clientX - left - stage.x() - PAD) / latest.current.pixelsPerSecond;
  // The resize cursor stays for the whole drag, even where the pointer has left the canvas.
  const releaseCursor = holdPageCursor("ew-resize");
  const move = (event: PointerEvent) => onMove(timeAt(event.clientX), event);
  const end = () => {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", end);
    window.removeEventListener("pointercancel", end);
    releaseCursor();
    onEnd?.();
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", end);
  window.addEventListener("pointercancel", end);
  return timeAt;
}
