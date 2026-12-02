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

const seconds = (duration: number) =>
  Array.from({ length: Math.floor(duration) + 1 }, (_, second) => second);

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
  const labelEvery = pixelsPerSecond >= 40 ? 1 : pixelsPerSecond >= 20 ? 2 : 5;
  return (
    <Layer listening={false}>
      {seconds(duration).map((second) => (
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

/** A line for each second behind the rows. */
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
      {seconds(duration).map((second) => (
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
