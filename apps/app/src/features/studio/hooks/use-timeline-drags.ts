import {
  useMemo,
  type Dispatch,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  type SetStateAction,
} from "react";

import type { ClipController } from "../components/clip-row";
import type { ReadoutHandle } from "../components/gesture-readout";
import { holdPageCursor } from "../components/stage-cursor";
import {
  MAX_DURATION,
  endOf,
  moveClip,
  resizeClipEnd,
  resizeClipStart,
  roundTime,
  snapClip,
  steppedTotal,
  snapTime,
  type Timing,
} from "../model/timeline";
import { ROW } from "../model/timeline-layout";
import { rippleOf } from "../model/ripple";
import {
  BAR_INSET,
  PAD,
  SNAP_DISTANCE,
  timeToX,
} from "../model/timeline-style";
import { withTiming, type DesignObject } from "../objects/registry";
import { followPointer } from "./follow-pointer";
import type { TimelineLatest } from "./timeline-latest";

/** How near the edge of the view a dragged clip makes the timeline scroll, and by how much each move. */
const EDGE = 40;
const SCROLL_STEP = 12;

/**
 * The clip whose length is being dragged, and what it carries along until it is let go: the new starts of the
 * clips after it, and the design's length.
 */
export type ClipDraft =
  | ({
      id: string;
      offset?: number;
      others?: Record<string, number>;
      total?: number;
    } & Timing)
  | null;

/** About how many pixels the timeline grows by at once while a clip is carried past the end of the design. */
const GROW_STEP_PX = 120;

interface DragOptions {
  latest: RefObject<TimelineLatest>;
  readout: RefObject<ReadoutHandle | null>;
  tracksRef: RefObject<HTMLDivElement | null>;
  setDraft: Dispatch<SetStateAction<ClipDraft>>;
  guide: RefObject<HTMLDivElement | null>;
  scroller: RefObject<HTMLDivElement | null>;
}

/** What the timeline's clips and playhead can be dragged to do. The controller keeps its identity. */
export function useTimelineDrags({
  latest,
  readout,
  tracksRef,
  setDraft,
  guide,
  scroller,
}: DragOptions) {
  const scrub = (
    container: HTMLDivElement | null,
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    const { playhead } = latest.current;
    if (playhead.playing) playhead.pause();
    const timeAt = followPointer(latest, container, scroller, (time) =>
      playhead.seek(roundTime(time)),
    );
    if (timeAt) playhead.seek(roundTime(timeAt(event.clientX)));
  };

  const controller = useMemo<ClipController>(() => {
    const move: { base: number | null; shown: number | null } = {
      base: null,
      shown: null,
    };
    const showGuide = (time: number | null) => {
      const line = guide.current;
      if (!line) return;
      if (time === null) {
        line.style.display = "none";
      } else {
        line.style.display = "block";
        line.style.left = `${timeToX(time, latest.current.pixelsPerSecond)}px`;
      }
    };
    const linesFor = (id: string) => [
      0,
      latest.current.duration,
      latest.current.playhead.time,
      ...latest.current.objects
        .filter((other) => other.id !== id)
        .flatMap((other) => [other.start, endOf(other)]),
    ];
    const threshold = () => SNAP_DISTANCE / latest.current.pixelsPerSecond;
    const snapShown = (time: number, lines: readonly number[]) => {
      const snapped = snapTime(time, lines, threshold());
      showGuide(snapped === time ? null : snapped);
      return snapped;
    };
    const showSpan = (timing: Timing | null) =>
      readout.current?.show(
        timing && {
          start: timing.start,
          end: endOf(timing),
          length: timing.duration,
        },
      );

    const autoScroll = (clientX: number) => {
      const element = scroller.current;
      if (!element) return 0;
      const { left, right } = element.getBoundingClientRect();
      let step = 0;
      if (clientX < left + EDGE) step = -SCROLL_STEP;
      else if (clientX > right - EDGE) step = SCROLL_STEP;
      const before = element.scrollLeft;
      element.scrollBy({ left: step });
      return element.scrollLeft - before;
    };

    const snapMove = (object: DesignObject, start: number, free: boolean) => {
      const lines = free ? [] : linesFor(object.id);
      const snap = snapClip(start, object.duration, lines, threshold());
      showGuide(snap.line);
      const at = snap.start;
      move.base ??= latest.current.duration;
      const timing = moveClip(object, at, MAX_DURATION);
      const end = endOf(timing);
      const shown = steppedTotal(
        move.base,
        end,
        Math.max(1, Math.ceil(GROW_STEP_PX / latest.current.pixelsPerSecond)),
        MAX_DURATION,
      );
      if (shown !== move.shown) {
        move.shown = shown;
        setDraft(
          shown === null ? null : { id: object.id, ...timing, total: shown },
        );
      }
      showSpan({ ...object, ...timing });
      return timing.start;
    };

    const commitMove = (object: DesignObject, start: number, row: number) => {
      const { objects } = latest.current;
      const timing = moveClip(object, start, MAX_DURATION);
      move.base = null;
      move.shown = null;
      setDraft(null);
      showSpan(null);
      showGuide(null);
      const placed = withTiming(object, timing);
      const layer = objects.length - 1 - row;
      const current = objects.findIndex(({ id }) => id === object.id);
      if (layer === current) latest.current.onResize(placed, false);
      else latest.current.onMoveToLayer(object.id, layer, placed);
    };

    return {
      select: (id) => latest.current.onSelect(id),
      startMove: (object, index, element, startClientX, startClientY) => {
        const pps = latest.current.pixelsPerSecond;
        const startLeft = PAD + object.start * pps;
        const startTop = index * ROW + BAR_INSET;
        const lowest = (latest.current.objects.length - 1) * ROW + BAR_INSET;
        const furthest =
          PAD + Math.max(0, MAX_DURATION - object.duration) * pps;
        let currentStart = object.start;
        let currentTop = startTop;
        let scrollOffset = 0;
        const releaseCursor = holdPageCursor("grabbing");
        element.style.zIndex = "10";
        element.style.transform = "scale(1.03)";
        element.style.filter = "drop-shadow(0 4px 12px rgba(0, 0, 0, 0.4))";

        const onMove = (pointer: PointerEvent) => {
          scrollOffset += autoScroll(pointer.clientX);
          const dx = pointer.clientX - startClientX + scrollOffset;
          const dy = pointer.clientY - startClientY;
          const rawLeft = Math.min(Math.max(startLeft + dx, PAD), furthest);
          currentTop = Math.min(Math.max(startTop + dy, BAR_INSET), lowest);
          const start = (rawLeft - PAD) / pps;
          currentStart = snapMove(object, start, pointer.altKey);
          element.style.left = `${PAD + currentStart * pps}px`;
          element.style.top = `${currentTop}px`;
        };

        const onEnd = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onEnd);
          window.removeEventListener("pointercancel", onEnd);
          releaseCursor();
          element.style.zIndex = "";
          element.style.transform = "";
          element.style.filter = "";
          element.style.top = `${startTop}px`;
          const row = Math.round((currentTop - BAR_INSET) / ROW);
          commitMove(object, currentStart, row);
        };

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onEnd);
        window.addEventListener("pointercancel", onEnd);
      },
      startResize: (object, edge, event) => {
        event.stopPropagation();
        latest.current.onSelect(object.id);
        const lines = linesFor(object.id);
        const { objects, duration } = latest.current;
        const ripple = edge === "end";
        let result: DesignObject | null = null;
        followPointer(
          latest,
          tracksRef.current,
          scroller,
          (time, pointer) => {
            const at = snapShown(time, pointer.altKey ? [] : lines);
            const raw =
              edge === "start"
                ? resizeClipStart(object, at)
                : resizeClipEnd(object, at, MAX_DURATION);
            const next = withTiming(object, raw);
            result = next;
            const rippled = rippleOf(objects, duration, next, ripple);
            setDraft({
              others: rippled.starts,
              total: rippled.duration,
              id: object.id,
              start: next.start,
              duration: next.duration,
              offset: next.kind === "video" ? next.offset : undefined,
            });
            showSpan(next);
          },
          () => {
            setDraft(null);
            showSpan(null);
            showGuide(null);
            if (result) latest.current.onResize(result, ripple);
          },
        );
      },
    };
  }, [latest, readout, tracksRef, setDraft, guide, scroller]);

  return { controller, scrub };
}
