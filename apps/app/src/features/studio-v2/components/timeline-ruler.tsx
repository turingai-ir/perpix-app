import { memo } from "react";
import { Group, Layer, Line, Rect, Text } from "react-konva";
import type Konva from "konva";

import { RULER } from "../model/timeline-layout";
import {
  DURATION_HANDLE,
  END_HANDLE,
  BEYOND,
  GRID,
  RULER_TEXT,
  timeToX,
} from "../model/timeline-style";
import { cursorProps, stopBubbling } from "./stage-cursor";

const pad2 = (n: number) => String(n).padStart(2, "0");
const clockLabel = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${pad2(seconds % 60)}`;

/** The spacings marks are drawn at, in seconds; zoomed out, a longer one keeps the marks apart. */
const STEPS = [1, 2, 5, 10, 15, 30, 60, 120, 300];
const MIN_MARK_GAP = 8;
const MIN_LABEL_GAP = 40;
const stepFor = (pixelsPerSecond: number, gap: number) =>
  STEPS.find((step) => step * pixelsPerSecond >= gap) ??
  STEPS[STEPS.length - 1]!;

/** Every `step` seconds from the start to `duration`. */
const marks = (duration: number, step: number) =>
  Array.from(
    { length: Math.floor(duration / step) + 1 },
    (_, index) => index * step,
  );

interface TicksProps {
  duration: number;
  pixelsPerSecond: number;
}

/** The ruler's marks and labels. They change only with the length of the design and the scale, not with a scroll. */
export const RulerTicks = memo(function RulerTicks({
  duration,
  pixelsPerSecond,
  fontFamily,
}: TicksProps & { fontFamily: string }) {
  const step = stepFor(pixelsPerSecond, MIN_MARK_GAP);
  // A label's spacing is a whole number of marks, so every label sits on a mark.
  const labelEvery = Math.max(
    step,
    STEPS.find(
      (candidate) =>
        candidate % step === 0 && candidate * pixelsPerSecond >= MIN_LABEL_GAP,
    ) ?? STEPS[STEPS.length - 1]!,
  );
  return (
    <Layer listening={false}>
      {marks(duration, step).map((second) => (
        <Group key={second} x={timeToX(second, pixelsPerSecond)}>
          <Line
            points={[0, RULER - (second % labelEvery === 0 ? 10 : 5), 0, RULER]}
            stroke={GRID}
            strokeWidth={1}
          />
          {second % labelEvery === 0 ? (
            <Text
              x={3}
              y={4}
              text={clockLabel(second)}
              fontSize={10}
              fontFamily={fontFamily}
              fill={RULER_TEXT}
            />
          ) : null}
        </Group>
      ))}
    </Layer>
  );
});

/** A line behind the rows at each of the ruler's marks. */
export const GridLines = memo(function GridLines({
  duration,
  pixelsPerSecond,
  height,
  width,
}: TicksProps & { height: number; width: number }) {
  return (
    <Layer listening={false}>
      {/* What lies beyond the end of the design. */}
      <Rect
        x={timeToX(duration, pixelsPerSecond)}
        width={Math.max(0, width - timeToX(duration, pixelsPerSecond))}
        height={height}
        fill={BEYOND}
      />
      {marks(duration, stepFor(pixelsPerSecond, MIN_MARK_GAP)).map((second) => (
        <Line
          key={second}
          points={[
            timeToX(second, pixelsPerSecond),
            0,
            timeToX(second, pixelsPerSecond),
            height,
          ]}
          stroke={GRID}
          strokeWidth={1}
        />
      ))}
    </Layer>
  );
});

/** The handle at the end of the design, on the ruler. Pulling it changes the length of the whole timeline. */
export const DurationHandle = memo(function DurationHandle({
  duration,
  pixelsPerSecond,
  onPointerDown,
}: TicksProps & {
  onPointerDown: (event: Konva.KonvaEventObject<PointerEvent>) => void;
}) {
  const x = timeToX(duration, pixelsPerSecond);
  return (
    <Layer>
      <Group x={x}>
        <Rect
          x={-DURATION_HANDLE / 2}
          y={0}
          width={DURATION_HANDLE}
          height={RULER}
          fill="transparent"
          {...cursorProps("ew-resize")}
          onPointerDown={onPointerDown}
          onMouseDown={stopBubbling}
          onTouchStart={stopBubbling}
        />
        <Rect
          x={-3}
          y={RULER / 2 - 9}
          width={6}
          height={18}
          cornerRadius={3}
          fill={END_HANDLE}
          listening={false}
        />
      </Group>
    </Layer>
  );
});
