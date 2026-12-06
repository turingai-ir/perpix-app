import type { RefObject } from "react";
import type Konva from "konva";

/** How far a finger may move and still be a tap. */
const TAP_SLOP = 8;

/** The id of the clip a node belongs to: the nearest parent with one. */
const clipOf = (node: Konva.Node): Konva.Node | null => {
  for (let at: Konva.Node | null = node; at; at = at.getParent()) {
    if (at.id()) return at;
  }
  return null;
};

interface PanOptions {
  scroller: RefObject<HTMLDivElement | null>;
  verticalScroller: RefObject<HTMLDivElement | null>;
  selectedId: string | null;
  /** A finger that only touched, without moving, is a press: on empty track it moves the playhead. */
  onTap: () => void;
}

/**
 * What a finger does on the tracks. The canvas takes every touch, so scrolling is done here: a finger on empty
 * track or on a clip that is not selected pulls the timeline along (sideways, and up and down across the
 * rows); only a clip that is selected is dragged. Returns whether the touch is a pan.
 */
export function startTouchPan(
  event: Konva.KonvaEventObject<PointerEvent>,
  { scroller, verticalScroller, selectedId, onTap }: PanOptions,
): boolean {
  const { evt } = event;
  if (evt.pointerType !== "touch") return false;
  const stage = event.target.getStage();
  const clip = event.target === stage ? null : clipOf(event.target);
  if (clip?.id() === selectedId) return false;

  // A clip that is not selected is selected by the press and not carried by the move.
  clip?.draggable(false);
  const sideways = scroller.current;
  const down = verticalScroller.current;
  const from = {
    x: evt.clientX,
    y: evt.clientY,
    left: sideways?.scrollLeft ?? 0,
    top: down?.scrollTop ?? 0,
  };
  let moved = false;

  const move = (pointer: PointerEvent) => {
    if (pointer.pointerId !== evt.pointerId) return;
    const dx = pointer.clientX - from.x;
    const dy = pointer.clientY - from.y;
    if (!moved && Math.hypot(dx, dy) < TAP_SLOP) return;
    moved = true;
    if (sideways) sideways.scrollLeft = from.left - dx;
    if (down) down.scrollTop = from.top - dy;
  };
  const end = (pointer: PointerEvent) => {
    if (pointer.pointerId !== evt.pointerId) return;
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", end);
    window.removeEventListener("pointercancel", end);
    clip?.draggable(true);
    if (!moved && !clip && pointer.type === "pointerup") onTap();
  };
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", end);
  window.addEventListener("pointercancel", end);
  return true;
}
