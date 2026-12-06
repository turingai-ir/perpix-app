import {
  useMemo,
  type Dispatch,
  type RefObject,
  type SetStateAction,
} from "react";
import type Konva from "konva";

import type { ClipController } from "../components/clip-row";
import type { ReadoutHandle } from "../components/gesture-readout";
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
import { rippleOf } from "../model/ripple";
import { SNAP_DISTANCE, timeToX } from "../model/timeline-style";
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
  tracksRef: RefObject<Konva.Stage | null>;
  setDraft: Dispatch<SetStateAction<ClipDraft>>;
  /** The line shown where a dragged edge locked onto another. */
  guide: RefObject<Konva.Line | null>;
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
    stage: Konva.Stage | null,
    event: Konva.KonvaEventObject<PointerEvent>,
  ) => {
    const { playhead } = latest.current;
    // The playhead moves in steps of a tenth of a second.
    const timeAt = followPointer(latest, stage, (time) =>
      playhead.seek(roundTime(time)),
    );
    if (timeAt) playhead.seek(roundTime(timeAt(event.evt.clientX)));
  };

  const controller = useMemo<ClipController>(() => {
    // The design's length when a move began: while a clip is carried past the end the timeline grows with it.
    const move: { base: number | null; shown: number | null } = {
      base: null,
      shown: null,
    };
    // The guide is moved on its node, like the playhead, so a drag renders nothing for it.
    const showGuide = (time: number | null) => {
      const line = guide.current;
      if (!line) return;
      line.visible(time !== null);
      if (time !== null) line.x(timeToX(time, latest.current.pixelsPerSecond));
      line.getLayer()?.batchDraw();
    };
    /** The times a clip's edge can lock onto: the ends of the design, the playhead and the other clips' edges. */
    const linesFor = (id: string) => [
      0,
      latest.current.duration,
      latest.current.playhead.time,
      ...latest.current.objects
        .filter((other) => other.id !== id)
        .flatMap((other) => [other.start, endOf(other)]),
    ];
    const threshold = () => SNAP_DISTANCE / latest.current.pixelsPerSecond;
    /** `time` locked onto a line nearby, with the guide shown on it while it is. */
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

    return {
      select: (id) => latest.current.onSelect(id),
      snapMove: (object, start, free) => {
        const lines = free ? [] : linesFor(object.id);
        // The start or the end of the clip locks onto a line nearby: the other clips' edges, the playhead, the
        // ends of the design.
        const snap = snapClip(start, object.duration, lines, threshold());
        showGuide(snap.line);
        const at = snap.start;
        move.base ??= latest.current.duration;
        // A clip can be carried past the end, and the design grows to hold it, up to the longest it can be.
        const timing = moveClip(object, at, MAX_DURATION);
        const end = endOf(timing);
        const shown = steppedTotal(
          move.base,
          end,
          Math.max(1, Math.ceil(GROW_STEP_PX / latest.current.pixelsPerSecond)),
          MAX_DURATION,
        );
        // The timeline is drawn again only when it grows a step, not at every move.
        if (shown !== move.shown) {
          move.shown = shown;
          setDraft(
            shown === null ? null : { id: object.id, ...timing, total: shown },
          );
        }
        showSpan({ ...object, ...timing });
        return timing.start;
      },
      commitMove: (object, start, row) => {
        const { objects } = latest.current;
        const timing = moveClip(object, start, MAX_DURATION);
        move.base = null;
        move.shown = null;
        setDraft(null);
        showSpan(null);
        showGuide(null);
        const placed = withTiming(object, timing);
        // Rows run from the top layer down.
        const layer = objects.length - 1 - row;
        const current = objects.findIndex(({ id }) => id === object.id);
        // The same step that places the clip makes the design long enough for it.
        if (layer === current) latest.current.onResize(placed, false);
        else latest.current.onMoveToLayer(object.id, layer, placed);
      },
      rowCount: () => latest.current.objects.length,
      autoScroll: (clientX) => {
        const element = scroller.current;
        if (!element) return 0;
        const { left, right } = element.getBoundingClientRect();
        let step = 0;
        if (clientX < left + EDGE) step = -SCROLL_STEP;
        else if (clientX > right - EDGE) step = SCROLL_STEP;
        const before = element.scrollLeft;
        element.scrollBy({ left: step });
        // The canvas follows at once, so the clip being carried is placed against where it now is.
        tracksRef.current?.x(-element.scrollLeft);
        return element.scrollLeft - before;
      },
      startResize: (object, edge, event) => {
        event.cancelBubble = true;
        latest.current.onSelect(object.id);
        const lines = linesFor(object.id);
        // Read once: while the drag lasts the timeline shows the design as it would be, longer or shorter.
        const { objects, duration } = latest.current;
        // Pulled from its end, a clip carries the ones after it, as in other video editors.
        const ripple = edge === "end";
        let result: DesignObject | null = null;
        followPointer(
          latest,
          tracksRef.current,
          (time, pointer) => {
            const at = snapShown(time, pointer.altKey ? [] : lines);
            const raw =
              edge === "start"
                ? resizeClipStart(object, at)
                : // Past the end of the design, which grows to hold it.
                  resizeClipEnd(object, at, MAX_DURATION);
            // A video's clip cannot outrun the video: the draft shows where it really ends up.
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
            // The resized object as the draft showed it: timing it again from the old one would read a clip
            // carried along by its edge as a moved one.
            if (result) latest.current.onResize(result, ripple);
          },
        );
      },
    };
  }, [latest, readout, tracksRef, setDraft, guide, scroller]);

  return { controller, scrub };
}
