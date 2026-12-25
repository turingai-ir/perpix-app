import type { PointerEvent as ReactPointerEvent, RefObject } from "react";

import { triggerHaptic } from "@perpix/ui/lib/haptic";
import type { ClipController } from "../components/clip-row";
import type { DesignObject } from "../objects/registry";

/** How far a finger may move and still be a tap or a hold. */
const TAP_SLOP = 8;
/** How long a finger rests on a clip before the clip comes loose to be carried. */
const HOLD_MS = 350;
/** How quickly a flung timeline comes to rest: its speed falls to a third in this many milliseconds. */
const GLIDE_MS = 325;
/** Slower than this, in pixels a millisecond, a lifted finger leaves the timeline where it is. */
const GLIDE_FROM = 0.15;
const GLIDE_UNTIL = 0.02;
/** A finger that rested this long before it lifted did not fling. */
const RESTED_MS = 60;

interface PanOptions {
  scroller: RefObject<HTMLDivElement | null>;
  verticalScroller: RefObject<HTMLDivElement | null>;
  objects: readonly DesignObject[];
  controller: ClipController;
  /** A press on the empty track, without moving: it moves the playhead. */
  onTap: () => void;
}

const wantsStill = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Lets a flung timeline run on and come to rest, until anything on the page is pressed. */
function glide(element: HTMLElement, speed: number) {
  if (Math.abs(speed) < GLIDE_FROM || wantsStill()) return;
  let velocity = speed;
  let position = element.scrollLeft;
  let last = performance.now();
  let frame = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("pointerdown", stop, true);
  };
  const step = (now: number) => {
    const elapsed = Math.min(50, now - last);
    last = now;
    velocity *= Math.exp(-elapsed / GLIDE_MS);
    position += velocity * elapsed;
    element.scrollLeft = position;
    const atEdge = Math.abs(element.scrollLeft - position) > 2;
    if (atEdge || Math.abs(velocity) < GLIDE_UNTIL) stop();
    else frame = requestAnimationFrame(step);
  };
  window.addEventListener("pointerdown", stop, true);
  frame = requestAnimationFrame(step);
}

/**
 * A pointer that pulls the timeline: along the time and up and down its rows. Resting on a clip picks the clip up
 * instead, and a tap selects it.
 */
export function startTimelinePan(
  event: ReactPointerEvent<HTMLDivElement>,
  { scroller, verticalScroller, objects, controller, onTap }: PanOptions,
) {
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
  let fingers = 1;
  let speed = 0;
  let last = { x: event.clientX, at: performance.now() };
  const hold =
    clipEl && clipObj && clipIndex >= 0
      ? window.setTimeout(() => {
          stop();
          triggerHaptic("light");
          controller.select(clipObj.id);
          controller.startMove(clipObj, clipIndex, clipEl, from.x, from.y);
        }, HOLD_MS)
      : 0;

  const move = (pointer: PointerEvent) => {
    if (pointer.pointerId !== from.pointerId || fingers > 1) return;
    const dx = pointer.clientX - from.x;
    const dy = pointer.clientY - from.y;
    if (!moved && Math.hypot(dx, dy) < TAP_SLOP) return;
    moved = true;
    window.clearTimeout(hold);
    const now = performance.now();
    if (now > last.at) {
      const latest = (last.x - pointer.clientX) / (now - last.at);
      speed = speed * 0.4 + latest * 0.6;
      last = { x: pointer.clientX, at: now };
    }
    if (sideways) sideways.scrollLeft = from.left - dx;
    if (down) down.scrollTop = from.top - dy;
  };
  // A second finger makes it a zoom, which moves the timeline itself.
  const join = (pointer: PointerEvent) => {
    if (pointer.pointerId === from.pointerId) return;
    fingers += 1;
    moved = true;
    window.clearTimeout(hold);
  };
  const stop = () => {
    window.clearTimeout(hold);
    window.removeEventListener("pointerdown", join);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", end);
    window.removeEventListener("pointercancel", end);
  };
  const end = (pointer: PointerEvent) => {
    if (pointer.pointerId !== from.pointerId) return;
    stop();
    if (pointer.type !== "pointerup") return;
    if (!moved) {
      if (clipObj) controller.select(clipObj.id);
      else onTap();
      return;
    }
    const rested = performance.now() - last.at > RESTED_MS;
    if (sideways && fingers === 1 && !rested) glide(sideways, speed);
  };
  window.addEventListener("pointerdown", join);
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", end);
  window.addEventListener("pointercancel", end);
}
