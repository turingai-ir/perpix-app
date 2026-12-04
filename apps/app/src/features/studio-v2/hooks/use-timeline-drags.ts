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
  endOf,
  moveClip,
  resizeClipEnd,
  resizeClipStart,
  roundTime,
  snapTime,
  type Timing,
} from "../model/timeline";
import { SNAP_DISTANCE } from "../model/timeline-style";
import { withTiming } from "../objects/registry";
import { followPointer } from "./follow-pointer";
import type { TimelineLatest } from "./timeline-latest";

/** The one clip whose length is being dragged, so only its row renders while it is. */
export type ClipDraft = ({ id: string } & Timing) | null;

interface DragOptions {
  latest: RefObject<TimelineLatest>;
  readout: RefObject<ReadoutHandle | null>;
  tracksRef: RefObject<Konva.Stage | null>;
  setDraft: Dispatch<SetStateAction<ClipDraft>>;
}

/** What the timeline's clips and playhead can be dragged to do. The controller keeps its identity. */
export function useTimelineDrags({
  latest,
  readout,
  tracksRef,
  setDraft,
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
        const byStart = snapTime(start, lines, threshold());
        const byEnd =
          snapTime(start + object.duration, lines, threshold()) -
          object.duration;
        const at = [byStart, byEnd].reduce(
          (best, candidate) =>
            Math.abs(candidate - start) < Math.abs(best - start)
              ? candidate
              : best,
          start,
        );
        const timing = moveClip(object, at, latest.current.duration);
        showSpan({ ...object, ...timing });
        return timing.start;
      },
      commitMove: (object, start) => {
        const timing = moveClip(object, start, latest.current.duration);
        showSpan(null);
        latest.current.onChange(withTiming(object, timing));
      },
      startResize: (object, edge, event) => {
        event.cancelBubble = true;
        latest.current.onSelect(object.id);
        const lines = linesFor(object.id);
        let result: Timing | null = null;
        followPointer(
          latest,
          tracksRef.current,
          (time, pointer) => {
            const at = snapTime(time, pointer.altKey ? [] : lines, threshold());
            const raw =
              edge === "start"
                ? resizeClipStart(object, at)
                : resizeClipEnd(object, at, latest.current.duration);
            // A video's clip cannot outrun the video: the draft shows where it really ends up.
            const next = withTiming(object, raw);
            result = { start: next.start, duration: next.duration };
            setDraft({ id: object.id, ...result });
            showSpan(next);
          },
          () => {
            setDraft(null);
            showSpan(null);
            if (result) latest.current.onChange(withTiming(object, result));
          },
        );
      },
    };
  }, [latest, readout, tracksRef, setDraft]);

  return { controller, scrub };
}
