import type { RefObject } from "react";

import { holdPageCursor } from "../components/stage-cursor";
import { PAD } from "../model/timeline-style";
import type { TimelineLatest } from "./timeline-latest";

/**
 * Follows the pointer across the window until it is released, so a drag survives leaving the container. Returns
 * what turns a pointer's `clientX` into a time, or nothing if there is no container.
 */
export function followPointer(
  latest: RefObject<TimelineLatest>,
  container: HTMLElement | null,
  onMove: (time: number, event: PointerEvent) => void,
  onEnd?: () => void,
) {
  if (!container) return;
  // Measured at every move: the container goes along when the timeline scrolls, also in the middle of a drag.
  const timeAt = (clientX: number) =>
    (clientX - container.getBoundingClientRect().left - PAD) /
    latest.current.pixelsPerSecond;
  // The resize cursor stays for the whole drag, even where the pointer has left the container.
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
