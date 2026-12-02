import type { RefObject } from "react";
import { Group, Layer, Line, Rect, Stage } from "react-konva";
import type Konva from "konva";

import { RULER } from "../model/timeline-layout";
import type { Timing } from "../model/timeline";
import { PLAYHEAD } from "../model/timeline-style";
import type { DesignObject } from "../objects/registry";
import { ClipRow, type ClipController } from "./clip-row";
import { DurationHandle, GridLines, RulerTicks } from "./timeline-ruler";

type StagePointer = Konva.KonvaEventObject<PointerEvent>;

interface Scale {
  contentWidth: number;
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
  contentWidth,
  total,
  pixelsPerSecond,
  fontFamily,
  onScrub,
  onDurationPointerDown,
}: RulerStageProps) {
  return (
    <Stage
      ref={stageRef}
      width={contentWidth}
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
          <Rect
            x={-5}
            y={0}
            width={10}
            height={9}
            cornerRadius={3}
            fill={PLAYHEAD}
          />
        </Group>
      </Layer>
    </Stage>
  );
}

interface TracksStageProps extends Scale {
  stageRef: RefObject<Konva.Stage | null>;
  headRef: RefObject<Konva.Line | null>;
  rowsRef: RefObject<Konva.Group | null>;
  viewportHeight: number;
  shown: readonly DesignObject[];
  /** The index of the first row in `shown` among all the rows. */
  from: number;
  selectedId: string | null;
  draft: ({ id: string } & Timing) | null;
  controller: ClipController;
  onScrub: (event: StagePointer) => void;
}

/** The rows in view, each with its clip, over the grid, with the playhead's line across them. */
export function TracksStage({
  stageRef,
  headRef,
  rowsRef,
  contentWidth,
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
}: TracksStageProps) {
  return (
    <Stage
      ref={stageRef}
      width={contentWidth}
      height={viewportHeight}
      className="touch-pan-y"
      onPointerDown={(event) => {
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
              timing={draft?.id === object.id ? draft : object}
              index={from + offset}
              selected={object.id === selectedId}
              pixelsPerSecond={pixelsPerSecond}
              duration={total}
              fontFamily={fontFamily}
              controller={controller}
            />
          ))}
        </Group>
      </Layer>
      <Layer listening={false}>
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
