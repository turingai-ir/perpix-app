import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type Konva from "konva";

import { useElementWidth } from "../hooks/use-element-width";
import { usePlayheadNodes } from "../hooks/use-playhead-nodes";
import { useRowWindow } from "../hooks/use-row-window";
import type { TimelineLatest } from "../hooks/timeline-latest";
import { useTimelineDrags, followPointer } from "../hooks/use-timeline-drags";
import type { ClipDraft } from "../hooks/use-timeline-drags";
import { useTimelineZoom } from "../hooks/use-timeline-zoom";
import type { Playhead } from "../hooks/use-playhead";
import {
  DEFAULT_DURATION,
  MAX_DURATION,
  MIN_DURATION,
  roundTime,
} from "../model/timeline";
import { ROW, tracksHeight } from "../model/timeline-layout";
import { PAD, PAD_END } from "../model/timeline-style";
import type { DesignObject } from "../objects/registry";
import { ClipList } from "./clip-list";
import { GestureReadout, type ReadoutHandle } from "./gesture-readout";
import { RulerStage, TracksStage } from "./timeline-stages";

interface TimelineTracksProps {
  objects: readonly DesignObject[];
  duration: number;
  selectedId: string | null;
  playhead: Playhead;
  onSelect: (id: string) => void;
  onChange: (object: DesignObject) => void;
  /** How far the timeline is zoomed in: 1 shows five seconds across. */
  zoom: number;
  onZoomChange: (zoom: number) => void;
  /** The design made this many seconds long. */
  onDurationChange: (duration: number) => void;
}

/**
 * The timeline: a ruler and one row per object, with each object's clip on its row. The clip can be dragged to
 * move it and pulled by its ends to change its length, and the ruler (or any empty part of the tracks) can be
 * dragged to move the playhead.
 *
 * It is painted on canvases and made to stay quick with many objects: the tracks' canvas is only as tall as the
 * rows in view and only those rows are drawn, a row is rendered again only when its own clip changes, the clip
 * being dragged is moved on its node, and the playhead is moved on its nodes, so playing renders nothing.
 */
export function TimelineTracks({
  objects,
  duration,
  selectedId,
  playhead,
  onSelect,
  onChange,
  zoom,
  onZoomChange,
  onDurationChange,
}: TimelineTracksProps) {
  const [boxRef, width] = useElementWidth();
  const scroller = useRef<HTMLDivElement>(null);
  const readout = useRef<ReadoutHandle>(null);
  const rulerRef = useRef<Konva.Stage>(null);
  const tracksRef = useRef<Konva.Stage>(null);
  const rulerHead = useRef<Konva.Group>(null);
  const tracksHead = useRef<Konva.Line>(null);
  // The length being dragged out of the design's end handle, so the rest of the editor is not rendered by it.
  const [draftDuration, setDraftDuration] = useState<number | null>(null);
  const [draft, setDraft] = useState<ClipDraft>(null);
  // Read once: asking the page for its font on every render would make it recalculate its styles.
  const [fontFamily] = useState(() =>
    typeof document === "undefined"
      ? "sans-serif"
      : getComputedStyle(document.body).fontFamily,
  );

  const total = draftDuration ?? duration;
  // Zoomed out, five seconds fill the width, whatever the length of the design: making the design longer
  // extends the timeline and does not squeeze it.
  const pixelsPerSecond =
    Math.max(1, (width - PAD - PAD_END) / DEFAULT_DURATION) * zoom;
  const contentWidth = Math.max(width, total * pixelsPerSecond + PAD + PAD_END);
  // The top layer is the first row, as in other editors.
  const rows = useMemo(() => [...objects].reverse(), [objects]);
  const viewportHeight = tracksHeight(rows.length);
  const contentHeight = Math.max(rows.length, 1) * ROW;

  const latest = useRef<TimelineLatest>({
    objects,
    duration: total,
    pixelsPerSecond,
    zoom,
    onSelect,
    onChange,
    onZoomChange,
    playhead,
  });
  useLayoutEffect(() => {
    latest.current = {
      objects,
      duration: total,
      pixelsPerSecond,
      zoom,
      onSelect,
      onChange,
      onZoomChange,
      playhead,
    };
  });

  const pinch = useTimelineZoom({
    scroller,
    latest,
    pixelsPerSecond,
    width,
    zoom,
  });
  const { controller, scrub } = useTimelineDrags({
    latest,
    readout,
    tracksRef,
    setDraft,
  });
  usePlayheadNodes({
    playhead,
    pixelsPerSecond,
    contentWidth,
    scroller,
    rulerHead,
    tracksHead,
  });
  const { verticalScroller, rowsGroup, onScroll, from, shown } = useRowWindow(
    rows,
    selectedId,
    width > 0,
  );

  /** Pulled out or in, the end of the design changes the length of the whole timeline. */
  const pullDuration = (event: { cancelBubble: boolean }) => {
    event.cancelBubble = true;
    let pulled = duration;
    followPointer(
      latest,
      rulerRef.current,
      (time) => {
        pulled = Math.min(
          Math.max(roundTime(time), MIN_DURATION),
          MAX_DURATION,
        );
        setDraftDuration(pulled);
        readout.current?.show({ length: pulled });
      },
      () => {
        setDraftDuration(null);
        readout.current?.show(null);
        if (pulled !== duration) onDurationChange(pulled);
      },
    );
  };

  const scale = { contentWidth, total, pixelsPerSecond, fontFamily };

  return (
    <div
      ref={boxRef}
      className="relative w-full"
      dir="ltr"
      data-testid="timeline"
      data-pixels-per-second={pixelsPerSecond}
    >
      <GestureReadout handle={readout} />
      {width > 0 ? (
        <div ref={scroller} className="overflow-x-auto" {...pinch}>
          <div style={{ width: contentWidth }}>
            <RulerStage
              {...scale}
              stageRef={rulerRef}
              headRef={rulerHead}
              onScrub={(event) => scrub(rulerRef.current, event)}
              onDurationPointerDown={pullDuration}
            />
            <div
              ref={verticalScroller}
              className="overflow-y-auto overscroll-contain"
              style={{ height: viewportHeight }}
              onScroll={onScroll}
            >
              <div style={{ height: contentHeight }}>
                <div
                  className="sticky top-0"
                  style={{ height: viewportHeight }}
                >
                  <TracksStage
                    {...scale}
                    stageRef={tracksRef}
                    headRef={tracksHead}
                    rowsRef={rowsGroup}
                    viewportHeight={viewportHeight}
                    shown={shown}
                    from={from}
                    selectedId={selectedId}
                    draft={draft}
                    controller={controller}
                    onScrub={(event) => scrub(tracksRef.current, event)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
      <ClipList objects={rows} onSelect={onSelect} />
    </div>
  );
}
