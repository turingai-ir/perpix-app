import type { RefObject } from "react";
import { Group, Layer, Line, Rect, Stage } from "react-konva";
import type Konva from "konva";

import { RULER } from "../model/timeline-layout";
import type { Filmstrip } from "../hooks/use-filmstrips";
import type { ClipDraft } from "../hooks/use-timeline-drags";
import { PLAYHEAD, SNAP_GUIDE } from "../model/timeline-style";
import type { DesignObject } from "../objects/registry";
import { ClipRow, type ClipController } from "./clip-row";
import { DurationHandle, GridLines, RulerTicks } from "./timeline-ruler";

type StagePointer = Konva.KonvaEventObject<PointerEvent>;

interface Scale {
  contentWidth: number;
  /** What is in view: the canvases are only this wide, and are moved along the timeline as it scrolls. */
  viewWidth: number;
  /** The length of the design, or what it is being dragged to. */
  total: number;
  pixelsPerSecond: number;
  fontFamily: string;
}

interface RulerStageProps extends Scale {
  stageRef: RefObject<Konva.Stage | null>;
  headRef: RefObject<Konva.Group | null>;
  onScrub: (event: StagePointer) => void;
  onDurationPointerDown: (event: StagePointer) => void;
}

/** The ruler: its marks, the handle at the design's end and the playhead's head. */
export function RulerStage({
  stageRef,
  headRef,
  viewWidth,
  total,
  pixelsPerSecond,
  fontFamily,
  onScrub,
  onDurationPointerDown,
}: RulerStageProps) {
  return (
    <Stage
      ref={stageRef}
      width={viewWidth}
      height={RULER}
      className="cursor-ew-resize touch-none"
      onPointerDown={onScrub}
    >
      <RulerTicks
        duration={total}
        pixelsPerSecond={pixelsPerSecond}
        fontFamily={fontFamily}
      />
      <DurationHandle
        duration={total}
        pixelsPerSecond={pixelsPerSecond}
        onPointerDown={onDurationPointerDown}
      />
      <Layer listening={false}>
        <Group ref={headRef}>
          <Line points={[0, 0, 0, RULER]} stroke={PLAYHEAD} strokeWidth={2} />
          {/* A knob big enough to see and grab, as in other video editors. */}
          <Rect
            x={-7}
            y={2}
            width={14}
            height={16}
            cornerRadius={5}
            fill={PLAYHEAD}
            stroke="#ffffff"
            strokeWidth={1.5}
          />
        </Group>
      </Layer>
    </Stage>
  );
}

interface TracksStageProps extends Scale {
  stageRef: RefObject<Konva.Stage | null>;
  headRef: RefObject<Konva.Line | null>;
  guideRef: RefObject<Konva.Line | null>;
  filmstrips: ReadonlyMap<string, Filmstrip>;
  rowsRef: RefObject<Konva.Group | null>;
  viewportHeight: number;
  shown: readonly DesignObject[];
  /** The index of the first row in `shown` among all the rows. */
  from: number;
  selectedId: string | null;
  draft: ClipDraft;
  controller: ClipController;
  onScrub: (event: StagePointer) => void;
  /** A finger's press: true when it is taken as a pan of the timeline, so it does nothing else. */
  onTouch: (event: StagePointer) => boolean;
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
  stageRef,
  headRef,
  guideRef,
  filmstrips,
  rowsRef,
  contentWidth,
  viewWidth,
  viewportHeight,
  total,
  pixelsPerSecond,
  fontFamily,
  shown,
  from,
  selectedId,
  draft,
  controller,
  onScrub,
  onTouch,
}: TracksStageProps) {
  return (
    <Stage
      ref={stageRef}
      width={viewWidth}
      height={viewportHeight}
      className="touch-none"
      onPointerDown={(event) => {
        if (onTouch(event)) return;
        // A press on empty track moves the playhead there; a clip handles its own presses.
        if (event.target === event.target.getStage()) onScrub(event);
      }}
    >
      <GridLines
        duration={total}
        pixelsPerSecond={pixelsPerSecond}
        height={viewportHeight}
        width={contentWidth}
      />
      <Layer>
        <Group ref={rowsRef}>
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
              filmstrip={
                object.kind === "video"
                  ? filmstrips.get(object.mediaId)
                  : undefined
              }
            />
          ))}
        </Group>
      </Layer>
      <Layer listening={false}>
        <Line
          ref={guideRef}
          points={[0, 0, 0, viewportHeight]}
          stroke={SNAP_GUIDE}
          strokeWidth={1}
          dash={[4, 3]}
          visible={false}
        />
        <Line
          ref={headRef}
          points={[0, 0, 0, viewportHeight]}
          stroke={PLAYHEAD}
          strokeWidth={2}
        />
      </Layer>
    </Stage>
  );
}
