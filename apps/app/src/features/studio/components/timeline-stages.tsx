import type { PointerEvent, RefObject } from "react";

import { RULER, ROW } from "../model/timeline-layout";
import type { Filmstrip } from "../hooks/use-filmstrips";
import type { ClipDraft } from "../hooks/use-timeline-drags";
import { PLAYHEAD, SNAP_GUIDE } from "../model/timeline-style";
import type { DesignObject } from "../objects/registry";
import { ClipRow, type ClipController } from "./clip-row";
import { DurationHandle, GridLines, RulerTicks } from "./timeline-ruler";

interface Scale {
  contentWidth: number;
  viewWidth: number;
  total: number;
  pixelsPerSecond: number;
  fontFamily: string;
  scroller: RefObject<HTMLDivElement | null>;
}

interface RulerStageProps extends Scale {
  rulerRef: RefObject<HTMLDivElement | null>;
  headRef: RefObject<HTMLDivElement | null>;
  onScrub: (event: PointerEvent<HTMLDivElement>) => void;
  onDurationPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
}

/** The ruler: its marks, the handle at the design's end and the playhead's head. */
export function RulerStage({
  rulerRef,
  headRef,
  contentWidth,
  viewWidth,
  total,
  pixelsPerSecond,
  fontFamily,
  scroller,
  onScrub,
  onDurationPointerDown,
}: RulerStageProps) {
  return (
    <div
      ref={rulerRef}
      className="relative cursor-ew-resize touch-none select-none"
      style={{ width: contentWidth, height: RULER }}
      onPointerDown={onScrub}
    >
      <RulerTicks
        duration={total}
        pixelsPerSecond={pixelsPerSecond}
        viewWidth={viewWidth}
        scroller={scroller}
        fontFamily={fontFamily}
      />
      <DurationHandle
        duration={total}
        pixelsPerSecond={pixelsPerSecond}
        onPointerDown={onDurationPointerDown}
      />
      <div
        ref={headRef}
        className="pointer-events-none absolute top-0 left-0 will-change-transform"
        style={{ height: RULER }}
      >
        <div
          className="absolute top-0"
          style={{
            left: -1,
            width: 2,
            height: RULER,
            backgroundColor: PLAYHEAD,
          }}
        />
        <div
          className="absolute"
          style={{
            left: -7,
            top: 2,
            width: 14,
            height: 16,
            borderRadius: 5,
            backgroundColor: PLAYHEAD,
            border: "1.5px solid #ffffff",
          }}
        />
      </div>
    </div>
  );
}

interface TracksStageProps extends Scale {
  tracksRef: RefObject<HTMLDivElement | null>;
  headRef: RefObject<HTMLDivElement | null>;
  guideRef: RefObject<HTMLDivElement | null>;
  filmstrips: ReadonlyMap<string, Filmstrip>;
  viewportHeight: number;
  contentHeight: number;
  shown: readonly DesignObject[];
  from: number;
  selectedId: string | null;
  draft: ClipDraft;
  controller: ClipController;
  onScrub: (event: PointerEvent<HTMLDivElement>) => void;
  onTouch: (event: PointerEvent<HTMLDivElement>) => boolean;
}

/** What a row shows while a clip is resized: the clip as drafted, or a clip it carries at its new start. */
const draftTiming = (draft: ClipDraft, object: DesignObject) => {
  if (!draft) return object;
  if (draft.id === object.id) return draft;
  const start = draft.others?.[object.id];
  return start === undefined ? object : { start, duration: object.duration };
};

/** The rows in view, each with its clip, over the grid, with the playhead's line across them. */
export function TracksStage({
  tracksRef,
  headRef,
  guideRef,
  filmstrips,
  contentWidth,
  viewWidth,
  viewportHeight,
  contentHeight,
  total,
  pixelsPerSecond,
  fontFamily,
  scroller,
  shown,
  from,
  selectedId,
  draft,
  controller,
  onScrub,
  onTouch,
}: TracksStageProps) {
  return (
    <div
      ref={tracksRef}
      className="relative touch-none select-none"
      style={{
        width: contentWidth,
        height: Math.max(contentHeight, viewportHeight),
      }}
      onPointerDown={(event) => {
        if (onTouch(event)) return;
        if (event.target === event.currentTarget) onScrub(event);
      }}
    >
      <div
        className="pointer-events-none sticky top-0 left-0"
        style={{ width: viewWidth, height: viewportHeight }}
      >
        <GridLines
          duration={total}
          pixelsPerSecond={pixelsPerSecond}
          height={viewportHeight}
          width={contentWidth}
          viewWidth={viewWidth}
          scroller={scroller}
        />
      </div>
      <div
        className="absolute inset-0"
        style={{ height: Math.max(shown.length * ROW, contentHeight) }}
      >
        {shown.map((object, offset) => (
          <ClipRow
            key={object.id}
            object={object}
            timing={draftTiming(draft, object)}
            index={from + offset}
            selected={object.id === selectedId}
            pixelsPerSecond={pixelsPerSecond}
            fontFamily={fontFamily}
            controller={controller}
            filmstrip={filmstrips.get(object.id)}
          />
        ))}
      </div>
      <div
        ref={guideRef}
        className="pointer-events-none absolute top-0 left-0 hidden"
        style={{
          width: 1,
          height: Math.max(contentHeight, viewportHeight),
          backgroundColor: SNAP_GUIDE,
        }}
      />
      <div
        ref={headRef}
        className="pointer-events-none absolute top-0 left-0 will-change-transform"
        style={{
          marginLeft: -1,
          width: 2,
          height: Math.max(contentHeight, viewportHeight),
          backgroundColor: PLAYHEAD,
        }}
      />
    </div>
  );
}
