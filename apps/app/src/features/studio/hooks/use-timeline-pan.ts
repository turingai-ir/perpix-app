import type { PointerEvent as ReactPointerEvent, RefObject } from "react";

import type { ClipController } from "../components/clip-row";
import type { DesignObject } from "../objects/registry";

/** How far a finger may move and still be a tap or a hold. */
const TAP_SLOP = 8;
/** How long a finger rests on a clip before the clip comes loose to be carried. */
const HOLD_MS = 350;

interface PanOptions {
  scroller: RefObject<HTMLDivElement | null>;
  verticalScroller: RefObject<HTMLDivElement | null>;
  objects: readonly DesignObject[];
  controller: ClipController;
  /** A finger that only touched, without moving, is a press: on empty track it moves the playhead. */
  onTap: () => void;
}

/**
 * Handles touch panning across the timeline and 350ms hold-to-drag on clips.
 */
export function startTouchPan(
  event: ReactPointerEvent<HTMLDivElement>,
  { scroller, verticalScroller, objects, controller, onTap }: PanOptions,
): boolean {
  if (event.pointerType !== "touch") return false;
  const target = event.target instanceof HTMLElement ? event.target : null;
  const clipEl = target?.closest<HTMLDivElement>("[data-clip-id]") ?? null;
  const clipId = clipEl?.dataset.clipId;
  const clipIndex = clipEl?.dataset.clipIndex
    ? Number(clipEl.dataset.clipIndex)
    : -1;
  const clipObj = clipId ? objects.find((o) => o.id === clipId) : undefined;

  const sideways = scroller.current;
  const down = verticalScroller.current;
  const from = {
    x: event.clientX,
    y: event.clientY,
    left: sideways?.scrollLeft ?? 0,
    top: down?.scrollTop ?? 0,
    pointerId: event.pointerId,
  };
  let moved = false;
  const hold =
    clipEl && clipObj && clipIndex >= 0
      ? window.setTimeout(() => {
          stop();
          navigator.vibrate?.(10);
          controller.startMove(clipObj, clipIndex, clipEl, from.x, from.y);
        }, HOLD_MS)
      : 0;

  const move = (pointer: PointerEvent) => {
    if (pointer.pointerId !== from.pointerId) return;
    const dx = pointer.clientX - from.x;
    const dy = pointer.clientY - from.y;
    if (!moved && Math.hypot(dx, dy) < TAP_SLOP) return;
    moved = true;
    window.clearTimeout(hold);
    if (sideways) sideways.scrollLeft = from.left - dx;
    if (down) down.scrollTop = from.top - dy;
  };
  const stop = () => {
    window.clearTimeout(hold);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", end);
    window.removeEventListener("pointercancel", end);
  };
  const end = (pointer: PointerEvent) => {
    if (pointer.pointerId !== from.pointerId) return;
    stop();
    if (!moved && !clipEl && pointer.type === "pointerup") onTap();
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", end);
  window.addEventListener("pointercancel", end);
  return true;
}
