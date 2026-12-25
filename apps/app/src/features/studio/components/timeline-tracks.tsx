import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";

import { useElementWidth } from "../hooks/use-element-width";
import { usePlayheadNodes } from "../hooks/use-playhead-nodes";
import { useRowWindow } from "../hooks/use-row-window";
import { useTimelineLatest } from "../hooks/timeline-latest";
import { useDurationPull } from "../hooks/use-duration-pull";
import { useTimelineDrags } from "../hooks/use-timeline-drags";
import type { ClipDraft } from "../hooks/use-timeline-drags";
import { startTimelinePan } from "../hooks/use-timeline-pan";
import { useTimelineZoom } from "../hooks/use-timeline-zoom";
import { useFilmstrips } from "../hooks/use-filmstrips";
import type { Playhead } from "../hooks/use-playhead";
import { DEFAULT_DURATION, roundTime } from "../model/timeline";
import { ROW, RULER, tracksHeight, zoomLimit } from "../model/timeline-layout";
import { lanesOf } from "../model/lanes";
import { FIXED_PLAYHEAD, PAD, PAD_END, leadOf } from "../model/timeline-style";
import type { DesignObject } from "../objects/registry";
import { ClipList } from "./clip-list";
import { GestureReadout, type ReadoutHandle } from "./gesture-readout";
import { PlayheadMark, RulerStage, TracksStage } from "./timeline-stages";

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
 * The timeline: a ruler and one row per object, with each object's clip on its row.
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
  const rulerRef = useRef<HTMLDivElement>(null);
  const tracksRef = useRef<HTMLDivElement>(null);
  const rulerHead = useRef<HTMLDivElement>(null);
  const tracksHead = useRef<HTMLDivElement>(null);
  const guide = useRef<HTMLDivElement>(null);
  const carryingRef = useRef(false);
  const filmstrips = useFilmstrips(designId, objects);
  const { draftDuration, pullDuration } = useDurationPull({
    duration,
    rulerRef,
    readout,
    carryingRef,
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
  const basePps = Math.max(1, (width - PAD - PAD_END) / DEFAULT_DURATION);
  const limit = zoomLimit(Math.max(duration, total), basePps);
  const pixelsPerSecond = basePps * Math.min(zoom, limit);
  useEffect(() => onZoomLimit(limit), [limit, onZoomLimit]);
  const contentWidth = Math.max(width, total * pixelsPerSecond + PAD + PAD_END);
  const lead = leadOf(width);
  // Kept as wide as the design was while a drag makes it shorter: a scroll cut short would pull the clip away.
  const scrollWidth = FIXED_PLAYHEAD
    ? Math.max(total, duration) * pixelsPerSecond + width
    : contentWidth;
  const rows = useMemo(() => lanesOf(objects), [objects]);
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
    carryingRef,
  });
  usePlayheadNodes({
    playhead,
    pixelsPerSecond,
    contentWidth,
    width,
    objects,
    scroller,
    rulerHead,
    tracksHead,
    carryingRef,
  });
  const { verticalScroller, onScroll, from, shown } = useRowWindow(
    rows,
    selectedId,
    width > 0,
  );

  const scale = {
    contentWidth,
    viewWidth: width,
    total,
    pixelsPerSecond,
    fontFamily,
    scroller,
  };

  const pull = (event: PointerEvent<HTMLDivElement>) => {
    if (!FIXED_PLAYHEAD && event.pointerType !== "touch") return false;
    // A second finger zooms; it must not pull as well.
    if (!event.isPrimary) return true;
    if (playhead.playing) playhead.pause();
    const { clientX } = event;
    startTimelinePan(event, {
      scroller,
      verticalScroller,
      objects,
      controller,
      onTap: () => {
        const left = tracksRef.current?.getBoundingClientRect().left ?? 0;
        playhead.seek(
          roundTime((clientX - left - PAD) / latest.current.pixelsPerSecond),
        );
      },
    });
    return true;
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
        <div
          ref={scroller}
          className="overflow-x-auto overscroll-contain"
          {...pinch}
        >
          <div
            className="overflow-clip"
            style={{ width: scrollWidth, paddingLeft: lead }}
          >
            <RulerStage
              {...scale}
              rulerRef={rulerRef}
              headRef={rulerHead}
              onScrub={(event) => {
                if (!FIXED_PLAYHEAD) scrub(rulerRef.current, event);
                else pull(event);
              }}
              onDurationPointerDown={(event) => pullDuration(event, latest)}
            />
            <div
              ref={verticalScroller}
              className="overflow-y-auto overscroll-contain"
              style={{ height: viewportHeight }}
              onScroll={onScroll}
            >
              <TracksStage
                {...scale}
                tracksRef={tracksRef}
                headRef={tracksHead}
                guideRef={guide}
                filmstrips={filmstrips}
                viewportHeight={viewportHeight}
                contentHeight={contentHeight}
                shown={shown}
                from={from}
                selectedId={selectedId}
                draft={draft}
                controller={controller}
                onScrub={(event) => scrub(tracksRef.current, event)}
                onPull={pull}
              />
            </div>
          </div>
        </div>
      ) : null}
      {FIXED_PLAYHEAD && width > 0 ? (
        <div
          data-testid="fixed-playhead"
          className="pointer-events-none absolute top-0"
          style={{ left: width / 2 }}
        >
          <PlayheadMark height={RULER + viewportHeight} />
        </div>
      ) : null}
      <ClipList objects={[...objects].reverse()} onSelect={onSelect} />
    </div>
  );
}
