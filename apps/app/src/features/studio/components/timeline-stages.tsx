import type { PointerEvent, RefObject } from "react";

import { RULER, ROW } from "../model/timeline-layout";
import type { Filmstrip } from "../hooks/use-filmstrips";
import type { ClipDraft } from "../hooks/use-timeline-drags";
import { FIXED_PLAYHEAD, PLAYHEAD, SNAP_GUIDE } from "../model/timeline-style";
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

/** The playhead: a line of `height` pixels with its head on the ruler, around the left edge of what holds it. */
export const PlayheadMark = ({ height }: { height: number }) => (
  <>
    <div
      className="absolute top-0"
      style={{ left: -1, width: 2, height, backgroundColor: PLAYHEAD }}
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
  </>
);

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
      data-testid="timeline-ruler"
      className="relative cursor-ew-resize touch-none select-none"
      style={{ width: contentWidth, height: RULER }}
      onPointerDown={onScrub}
    >
      <RulerTicks
        duration={total}
        pixelsPerSecond={pixelsPerSecond}
        viewWidth={viewWidth}
        width={contentWidth}
        scroller={scroller}
        fontFamily={fontFamily}
      />
      <DurationHandle
        duration={total}
        pixelsPerSecond={pixelsPerSecond}
        onPointerDown={onDurationPointerDown}
      />
      {FIXED_PLAYHEAD ? null : (
        <div
          ref={headRef}
          className="pointer-events-none absolute top-0 left-0 will-change-transform"
          style={{ height: RULER }}
        >
          <PlayheadMark height={RULER} />
        </div>
      )}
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
  shown: readonly (readonly DesignObject[])[];
  from: number;
  selectedId: string | null;
  draft: ClipDraft;
  controller: ClipController;
  onScrub: (event: PointerEvent<HTMLDivElement>) => void;
  /** A press that pulls the timeline, or a clip off it; true when it was one. */
  onPull: (event: PointerEvent<HTMLDivElement>) => boolean;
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
  onPull,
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
        if (onPull(event)) return;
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
        {shown
          .flatMap((lane, offset) =>
            lane.map((object) => ({ object, row: from + offset })),
          )
          .map(({ object, row }) => (
            <ClipRow
              key={object.id}
              object={object}
              timing={draftTiming(draft, object)}
              index={row}
              selected={object.id === selectedId}
              pixelsPerSecond={pixelsPerSecond}
              fontFamily={fontFamily}
              controller={controller}
              filmstrip={
                object.kind === "video"
                  ? filmstrips.get(object.mediaId)
                  : undefined
              }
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
      {FIXED_PLAYHEAD ? null : (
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
      )}
    </div>
  );
}
