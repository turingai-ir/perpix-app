import {
  memo,
  useEffect,
  useRef,
  type PointerEvent,
  type RefObject,
} from "react";

import { formatLength } from "@/shared/utils/persian-format";
import { RULER } from "../model/timeline-layout";
import {
  BEYOND,
  DURATION_HANDLE,
  END_HANDLE,
  GRID,
  RULER_TEXT,
  leadOf,
  timeToX,
} from "../model/timeline-style";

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
  viewWidth: number;
  /** How wide the timeline is, from its start to its end. */
  width: number;
  scroller: RefObject<HTMLDivElement | null>;
}

/** How far into the timeline a canvas of the view's size stands: it sticks to the view, within the timeline's own ends. */
const canvasLeft = (
  scroller: RefObject<HTMLDivElement | null>,
  viewWidth: number,
  width: number,
) =>
  Math.min(
    Math.max((scroller.current?.scrollLeft ?? 0) - leadOf(viewWidth), 0),
    Math.max(0, width - viewWidth),
  );

/** The ruler's marks and labels, painted on a viewport-sized Canvas 2D synced with horizontal scroll. */
export const RulerTicks = memo(function RulerTicks({
  duration,
  pixelsPerSecond,
  viewWidth,
  width,
  scroller,
  fontFamily,
}: TicksProps & { fontFamily: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || viewWidth <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(viewWidth * dpr));
    canvas.height = Math.max(1, Math.round(RULER * dpr));

    const draw = () => {
      const scrollLeft = canvasLeft(scroller, viewWidth, width);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, viewWidth, RULER);
      context.translate(-scrollLeft, 0);

      const step = stepFor(pixelsPerSecond, MIN_MARK_GAP);
      const labelEvery = Math.max(
        step,
        STEPS.find(
          (candidate) =>
            candidate % step === 0 &&
            candidate * pixelsPerSecond >= MIN_LABEL_GAP,
        ) ?? STEPS[STEPS.length - 1]!,
      );

      context.beginPath();
      forEachMark(duration, step, (second) => {
        const x = timeToX(second, pixelsPerSecond);
        if (x < scrollLeft - 20 || x > scrollLeft + viewWidth + 20) return;
        context.moveTo(x, RULER - (second % labelEvery === 0 ? 10 : 5));
        context.lineTo(x, RULER);
      });
      context.strokeStyle = GRID;
      context.lineWidth = 1;
      context.stroke();

      context.fillStyle = RULER_TEXT;
      context.font = `10px ${fontFamily}`;
      context.textBaseline = "middle";
      forEachMark(duration, step, (second) => {
        if (second % labelEvery !== 0) return;
        const x = timeToX(second, pixelsPerSecond);
        if (x < scrollLeft - 40 || x > scrollLeft + viewWidth + 20) return;
        context.fillText(formatLength(second), x + 3, 9);
      });
    };

    draw();
    const el = scroller.current;
    el?.addEventListener("scroll", draw, { passive: true });
    return () => el?.removeEventListener("scroll", draw);
  }, [duration, pixelsPerSecond, viewWidth, width, scroller, fontFamily]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none sticky left-0 block"
      style={{ width: viewWidth, height: RULER }}
    />
  );
});

/** A line behind the rows at each of the ruler's marks. */
export const GridLines = memo(function GridLines({
  duration,
  pixelsPerSecond,
  height,
  width,
  viewWidth,
  scroller,
}: TicksProps & { height: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || viewWidth <= 0 || height <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(viewWidth * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));

    const draw = () => {
      const scrollLeft = canvasLeft(scroller, viewWidth, width);
      const end = timeToX(duration, pixelsPerSecond);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, viewWidth, height);
      context.translate(-scrollLeft, 0);

      // What lies beyond the end of the design.
      if (end < scrollLeft + viewWidth) {
        context.fillStyle = BEYOND;
        context.fillRect(end, 0, Math.max(0, width - end), height);
      }

      context.beginPath();
      forEachMark(
        duration,
        stepFor(pixelsPerSecond, MIN_MARK_GAP),
        (second) => {
          const x = timeToX(second, pixelsPerSecond);
          if (x < scrollLeft - 2 || x > scrollLeft + viewWidth + 2) return;
          context.moveTo(x, 0);
          context.lineTo(x, height);
        },
      );
      context.strokeStyle = GRID;
      context.lineWidth = 1;
      context.stroke();
    };

    draw();
    const el = scroller.current;
    el?.addEventListener("scroll", draw, { passive: true });
    return () => el?.removeEventListener("scroll", draw);
  }, [duration, pixelsPerSecond, height, width, viewWidth, scroller]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none sticky left-0 block"
      style={{ width: viewWidth, height }}
    />
  );
});

/** The handle at the end of the design, on the ruler. Pulling it changes the length of the whole timeline. */
export const DurationHandle = memo(function DurationHandle({
  duration,
  pixelsPerSecond,
  onPointerDown,
}: {
  duration: number;
  pixelsPerSecond: number;
  onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
}) {
  const x = timeToX(duration, pixelsPerSecond);
  return (
    <div
      onPointerDown={onPointerDown}
      className="absolute top-0 flex cursor-ew-resize items-center justify-center"
      style={{
        left: x - DURATION_HANDLE / 2,
        width: DURATION_HANDLE,
        height: RULER,
      }}
    >
      <div
        className="pointer-events-none rounded-full"
        style={{
          width: 6,
          height: 18,
          backgroundColor: END_HANDLE,
        }}
      />
    </div>
  );
});
