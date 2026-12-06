import { memo } from "react";
import { Group, Layer, Rect, Shape } from "react-konva";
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
const forEachMark = (
  duration: number,
  step: number,
  visit: (second: number) => void,
) => {
  for (let second = 0; second <= duration; second += step) visit(second);
};

interface TicksProps {
  duration: number;
  pixelsPerSecond: number;
}

/**
 * The ruler's marks and labels, painted as one shape: a mark per node would make zooming (which changes every
 * one of them) rebuild hundreds of nodes. They change only with the length of the design and the scale.
 */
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
      <Shape
        listening={false}
        sceneFunc={(context) => {
          context.beginPath();
          forEachMark(duration, step, (second) => {
            const x = timeToX(second, pixelsPerSecond);
            context.moveTo(x, RULER - (second % labelEvery === 0 ? 10 : 5));
            context.lineTo(x, RULER);
          });
          context.setAttr("strokeStyle", GRID);
          context.setAttr("lineWidth", 1);
          context.stroke();
          context.setAttr("fillStyle", RULER_TEXT);
          context.setAttr("font", `10px ${fontFamily}`);
          context.setAttr("textBaseline", "middle");
          forEachMark(duration, step, (second) => {
            if (second % labelEvery !== 0) return;
            context.fillText(
              clockLabel(second),
              timeToX(second, pixelsPerSecond) + 3,
              9,
            );
          });
        }}
      />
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
  const end = timeToX(duration, pixelsPerSecond);
  return (
    <Layer listening={false}>
      <Shape
        listening={false}
        sceneFunc={(context) => {
          // What lies beyond the end of the design.
          context.setAttr("fillStyle", BEYOND);
          context.fillRect(end, 0, Math.max(0, width - end), height);
          context.beginPath();
          forEachMark(
            duration,
            stepFor(pixelsPerSecond, MIN_MARK_GAP),
            (second) => {
              const x = timeToX(second, pixelsPerSecond);
              context.moveTo(x, 0);
              context.lineTo(x, height);
            },
          );
          context.setAttr("strokeStyle", GRID);
          context.setAttr("lineWidth", 1);
          context.stroke();
        }}
      />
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
