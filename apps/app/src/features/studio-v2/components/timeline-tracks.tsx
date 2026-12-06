import { useEffect, useMemo, useRef, useState } from "react";
import type Konva from "konva";

import { useElementWidth } from "../hooks/use-element-width";
import { usePlayheadNodes } from "../hooks/use-playhead-nodes";
import { useRowWindow } from "../hooks/use-row-window";
import { useTimelineLatest } from "../hooks/timeline-latest";
import { useDurationPull } from "../hooks/use-duration-pull";
import { useTimelineDrags } from "../hooks/use-timeline-drags";
import type { ClipDraft } from "../hooks/use-timeline-drags";
import { startTouchPan } from "../hooks/use-timeline-pan";
import { useStageScroll } from "../hooks/use-stage-scroll";
import { useTimelineZoom } from "../hooks/use-timeline-zoom";
import { useFilmstrips } from "../hooks/use-filmstrips";
import type { Playhead } from "../hooks/use-playhead";
import { DEFAULT_DURATION, roundTime } from "../model/timeline";
import { ROW, tracksHeight, zoomLimit } from "../model/timeline-layout";
import { PAD, PAD_END } from "../model/timeline-style";
import type { DesignObject } from "../objects/registry";
import { ClipList } from "./clip-list";
import { GestureReadout, type ReadoutHandle } from "./gesture-readout";
import { RulerStage, TracksStage } from "./timeline-stages";

interface TimelineTracksProps {
  designId: string;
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
  onMoveToLayer: (id: string, layer: number, placed?: DesignObject) => void;
  onResize: (object: DesignObject, ripple: boolean) => void;
  /** Told the closest zoom the tracks can take for the design's length and their width. */
  onZoomLimit: (zoom: number) => void;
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
  designId,
  objects,
  duration,
  selectedId,
  playhead,
  onSelect,
  onChange,
  zoom,
  onZoomChange,
  onDurationChange,
  onMoveToLayer,
  onResize,
  onZoomLimit,
}: TimelineTracksProps) {
  const [boxRef, width] = useElementWidth();
  const scroller = useRef<HTMLDivElement>(null);
  const readout = useRef<ReadoutHandle>(null);
  const rulerRef = useRef<Konva.Stage>(null);
  const tracksRef = useRef<Konva.Stage>(null);
  const rulerHead = useRef<Konva.Group>(null);
  const tracksHead = useRef<Konva.Line>(null);
  const guide = useRef<Konva.Line>(null);
  const filmstrips = useFilmstrips(designId, objects);
  const { draftDuration, pullDuration } = useDurationPull({
    duration,
    rulerRef,
    readout,
    onDurationChange,
  });
  const [draft, setDraft] = useState<ClipDraft>(null);
  // Read once: asking the page for its font on every render would make it recalculate its styles.
  const [fontFamily] = useState(() =>
    typeof document === "undefined"
      ? "sans-serif"
      : getComputedStyle(document.body).fontFamily,
  );

  const total = draft?.total ?? draftDuration ?? duration;
  // Zoomed out, five seconds fill the width, whatever the length of the design: making the design longer
  // extends the timeline and does not squeeze it.
  const basePps = Math.max(1, (width - PAD - PAD_END) / DEFAULT_DURATION);
  const limit = zoomLimit(Math.max(duration, total), basePps);
  // Never wider than a canvas can be, whatever zoom was asked for.
  const pixelsPerSecond = basePps * Math.min(zoom, limit);
  useEffect(() => onZoomLimit(limit), [limit, onZoomLimit]);
  const contentWidth = Math.max(width, total * pixelsPerSecond + PAD + PAD_END);
  // The top layer is the first row, as in other editors.
  const rows = useMemo(() => [...objects].reverse(), [objects]);
  const viewportHeight = tracksHeight(rows.length);
  const contentHeight = Math.max(rows.length, 1) * ROW;

  const latest = useTimelineLatest({
    objects,
    duration: total,
    pixelsPerSecond,
    zoom: Math.min(zoom, limit),
    onSelect,
    onChange,
    onMoveToLayer,
    onResize,
    onZoomChange,
    playhead,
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
    guide,
    scroller,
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
  useStageScroll(scroller, [rulerRef, tracksRef], width > 0, contentWidth);

  const scale = {
    contentWidth,
    viewWidth: width,
    total,
    pixelsPerSecond,
    fontFamily,
  };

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
            <div className="sticky left-0" style={{ width }}>
              <RulerStage
                {...scale}
                stageRef={rulerRef}
                headRef={rulerHead}
                onScrub={(event) => scrub(rulerRef.current, event)}
                onDurationPointerDown={(event) => pullDuration(event, latest)}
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
                      guideRef={guide}
                      filmstrips={filmstrips}
                      rowsRef={rowsGroup}
                      viewportHeight={viewportHeight}
                      shown={shown}
                      from={from}
                      selectedId={selectedId}
                      draft={draft}
                      controller={controller}
                      onScrub={(event) => scrub(tracksRef.current, event)}
                      onTouch={(event) =>
                        startTouchPan(event, {
                          scroller,
                          verticalScroller,
                          onTap: () => {
                            const left =
                              tracksRef.current
                                ?.container()
                                .getBoundingClientRect().left ?? 0;
                            const { playhead: head, pixelsPerSecond: pps } =
                              latest.current;
                            head.seek(
                              roundTime(
                                (event.evt.clientX -
                                  left -
                                  (tracksRef.current?.x() ?? 0) -
                                  PAD) /
                                  pps,
                              ),
                            );
                          },
                        })
                      }
                    />
                  </div>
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
