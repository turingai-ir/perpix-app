import {
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type UIEvent,
} from "react";
import { Group, Layer, Line, Rect, Shape, Stage, Text } from "react-konva";
import type Konva from "konva";

import { useAppTranslate } from "@/shared/hooks";
import { COARSE_POINTER } from "../model/pointer";
import type { Playhead } from "../hooks/use-playhead";
import {
  DEFAULT_DURATION,
  MAX_DURATION,
  MIN_DURATION,
  endOf,
  formatTime,
  moveClip,
  resizeClipEnd,
  roundTime,
  resizeClipStart,
  snapTime,
  type Timing,
} from "../model/timeline";
import {
  MAX_VISIBLE_ROWS,
  ROW,
  RULER,
  clampZoom,
  tracksHeight,
} from "../model/timeline-layout";
import { definitionOf, type DesignObject } from "../objects/registry";
import { GestureReadout, type ReadoutHandle } from "./gesture-readout";
import { cursorProps, holdPageCursor, setStageCursor } from "./stage-cursor";

/** Room before the start of the design, so its first handle can be reached. */
const PAD = 14;
/** More room after the end, for the last label of the ruler. */
const PAD_END = 30;
const BAR_INSET = 4;
const BAR_HEIGHT = ROW - 2 * BAR_INSET;
/** The handles at a clip's ends: wide enough for a finger on a touch screen. */
const HANDLE = COARSE_POINTER ? 24 : 16;
/** The touch target of the design's end handle. */
const DURATION_HANDLE = COARSE_POINTER ? 44 : 28;
/** How close, in screen pixels, a clip's edge has to come to a line to lock onto it. */
const SNAP_DISTANCE = 4;
/** Rows drawn beyond the ones in view, so a scroll never shows an empty row. */
const OVERSCAN_ROWS = 2;

// Artwork on a canvas, not UI: the colours are the same in every theme.
const BAR = "#475569";
const BAR_SELECTED = "#3b82f6";
const BAR_TEXT = "#ffffff";
const HANDLE_COLOR = "rgba(255,255,255,0.85)";
const RULER_TEXT = "#94a3b8";
const GRID = "rgba(148,163,184,0.25)";
const PLAYHEAD = "#f43f5e";
const BEYOND = "rgba(0,0,0,0.25)";
const END_HANDLE = "#94a3b8";

interface TimelineTracksProps {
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
}

/** The width of an element, kept up to date as it is resized. */
function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.floor(entry.contentRect.width));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

const pad2 = (n: number) => String(n).padStart(2, "0");
const clockLabel = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${pad2(seconds % 60)}`;

const seconds = (duration: number) =>
  Array.from({ length: Math.floor(duration) + 1 }, (_, second) => second);
const timeToX = (time: number, pixelsPerSecond: number) =>
  PAD + time * pixelsPerSecond;

interface TicksProps {
  duration: number;
  pixelsPerSecond: number;
}

/** The ruler's marks and labels. They change only with the length of the design and the scale, not with a scroll. */
const RulerTicks = memo(function RulerTicks({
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
const GridLines = memo(function GridLines({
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
const DurationHandle = memo(function DurationHandle({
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

const stopBubbling = (event: Konva.KonvaEventObject<Event>) => {
  event.cancelBubble = true;
};

/** What a clip's row can ask of the timeline. Its identity never changes, so a row is rendered only for itself. */
interface ClipController {
  select: (id: string) => void;
  /** Where a clip dragged to start at `start` should land, locked onto the lines nearby unless `free`. */
  snapMove: (object: DesignObject, start: number, free: boolean) => number;
  commitMove: (object: DesignObject, start: number) => void;
  startResize: (
    object: DesignObject,
    edge: "start" | "end",
    event: Konva.KonvaEventObject<PointerEvent>,
  ) => void;
}

interface ClipRowProps {
  object: DesignObject;
  /** The timing to draw: the object's own, or what is being dragged. */
  timing: Timing;
  index: number;
  selected: boolean;
  pixelsPerSecond: number;
  duration: number;
  fontFamily: string;
  controller: ClipController;
}

/** One object's clip. It is rendered again only when its own timing, selection or scale changes. */
const ClipRow = memo(function ClipRow({
  object,
  timing,
  index,
  selected,
  pixelsPerSecond,
  duration,
  fontFamily,
  controller,
}: ClipRowProps) {
  const width = timing.duration * pixelsPerSecond;
  const label = definitionOf(object).describe(object);
  const furthest =
    PAD + Math.max(0, duration - timing.duration) * pixelsPerSecond;
  // A very short clip has less room than the handles ask for, and they give way, so that it can still be moved.
  const handle = Math.min(HANDLE, Math.max(8, width / 3));

  return (
    <Group
      x={PAD + timing.start * pixelsPerSecond}
      y={index * ROW + BAR_INSET}
      draggable
      dragBoundFunc={function (this: Konva.Node, position) {
        return {
          x: Math.min(Math.max(position.x, PAD), furthest),
          y: this.absolutePosition().y,
        };
      }}
      onPointerDown={() => controller.select(object.id)}
      onDragStart={(event) => setStageCursor(event.target, "grabbing")}
      onDragMove={(event) => {
        // The clip is moved on its node; React is told only when the drag is over. Holding Alt turns the
        // locking onto other clips off.
        const start = (event.target.x() - PAD) / pixelsPerSecond;
        const snapped = controller.snapMove(object, start, event.evt.altKey);
        event.target.x(PAD + snapped * pixelsPerSecond);
      }}
      onDragEnd={(event) => {
        setStageCursor(event.target, "grab");
        controller.commitMove(
          object,
          (event.target.x() - PAD) / pixelsPerSecond,
        );
      }}
    >
      {/* The bar, its grips and its label are drawn in one go: a bar is four nodes, not a dozen. */}
      <Shape
        width={width}
        height={BAR_HEIGHT}
        listening
        {...cursorProps("grab")}
        sceneFunc={(context) => {
          // A rounded bar, its corners rounder than a short bar is wide.
          const r = Math.min(8, width / 2, BAR_HEIGHT / 2);
          context.beginPath();
          context.moveTo(r, 0);
          context.lineTo(width - r, 0);
          context.arc(width - r, r, r, -Math.PI / 2, 0);
          context.lineTo(width, BAR_HEIGHT - r);
          context.arc(width - r, BAR_HEIGHT - r, r, 0, Math.PI / 2);
          context.lineTo(r, BAR_HEIGHT);
          context.arc(r, BAR_HEIGHT - r, r, Math.PI / 2, Math.PI);
          context.lineTo(0, r);
          context.arc(r, r, r, Math.PI, (3 * Math.PI) / 2);
          context.closePath();
          context.setAttr("fillStyle", selected ? BAR_SELECTED : BAR);
          context.fill();

          // The grips at both ends.
          context.setAttr("fillStyle", HANDLE_COLOR);
          const grip = Math.min(3, handle / 3);
          context.fillRect(handle / 2 - grip / 2, BAR_HEIGHT / 2 - 7, grip, 14);
          context.fillRect(
            width - handle / 2 - grip / 2,
            BAR_HEIGHT / 2 - 7,
            grip,
            14,
          );

          // The label, clipped to what is between the grips.
          context.save();
          context.beginPath();
          context.rect(handle, 0, Math.max(0, width - 2 * handle), BAR_HEIGHT);
          context.clip();
          context.setAttr("fillStyle", BAR_TEXT);
          context.setAttr("font", `12px ${fontFamily}`);
          context.setAttr("textBaseline", "middle");
          context.fillText(label, handle, BAR_HEIGHT / 2);
          context.restore();
        }}
        hitFunc={(context, shape) => {
          context.beginPath();
          context.rect(0, 0, width, BAR_HEIGHT);
          context.closePath();
          context.fillStrokeShape(shape);
        }}
      />
      {(["start", "end"] as const).map((edge) => (
        <Rect
          key={edge}
          x={edge === "start" ? 0 : width - handle}
          width={handle}
          height={BAR_HEIGHT}
          fill="transparent"
          {...cursorProps("ew-resize")}
          onPointerDown={(event) => controller.startResize(object, edge, event)}
          // Konva starts dragging the clip from the mouse and touch events, not the pointer one, so those
          // must not reach the clip either, or it would move while its length is changed.
          onMouseDown={stopBubbling}
          onTouchStart={stopBubbling}
        />
      ))}
    </Group>
  );
});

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
  objects,
  duration,
  selectedId,
  playhead,
  onSelect,
  onChange,
  zoom,
  onZoomChange,
  onDurationChange,
}: TimelineTracksProps) {
  const [boxRef, width] = useWidth();
  const scroller = useRef<HTMLDivElement>(null);
  const readout = useRef<ReadoutHandle>(null);
  const verticalScroller = useRef<HTMLDivElement>(null);
  // The length being dragged out of the design's end handle, so the rest of the editor is not rendered by it.
  const [draftDuration, setDraftDuration] = useState<number | null>(null);
  const total = draftDuration ?? duration;
  const rulerRef = useRef<Konva.Stage>(null);
  const tracksRef = useRef<Konva.Stage>(null);
  const rulerHead = useRef<Konva.Group>(null);
  const tracksHead = useRef<Konva.Line>(null);
  const rowsGroup = useRef<Konva.Group>(null);
  // The one clip whose length is being dragged, so only its row renders while it is.
  const [draft, setDraft] = useState<({ id: string } & Timing) | null>(null);
  const [firstRow, setFirstRow] = useState(0);
  // Read once: asking the page for its font on every render would make it recalculate its styles.
  const [fontFamily] = useState(() =>
    typeof document === "undefined"
      ? "sans-serif"
      : getComputedStyle(document.body).fontFamily,
  );

  // Zoomed out, five seconds fill the width, whatever the length of the design: making the design longer
  // extends the timeline and does not squeeze it.
  const pixelsPerSecond =
    Math.max(1, (width - PAD - PAD_END) / DEFAULT_DURATION) * zoom;
  const contentWidth = Math.max(width, total * pixelsPerSecond + PAD + PAD_END);
  // The top layer is the first row, as in other editors.
  const rows = useMemo(() => [...objects].reverse(), [objects]);
  const viewportHeight = tracksHeight(rows.length);
  const contentHeight = Math.max(rows.length, 1) * ROW;

  // What the clips' handlers need, kept where they can read it without being rebuilt: a row that is handed a new
  // function every render has to render every time.
  const latest = useRef({
    objects,
    duration: total,
    pixelsPerSecond,
    zoom,
    onSelect,
    onChange,
    onZoomChange,
    playhead,
  });
  useLayoutEffect(() => {
    latest.current = {
      objects,
      duration: total,
      pixelsPerSecond,
      zoom,
      onSelect,
      onChange,
      onZoomChange,
      playhead,
    };
  });

  // Zooming keeps the time under the pointer (or the middle of the view) where it is, by moving the scroll.
  const anchor = useRef<{ time: number; offset: number } | null>(null);
  const previous = useRef({ pixelsPerSecond, width, zoom });
  useLayoutEffect(() => {
    const element = scroller.current;
    const before = previous.current;
    previous.current = { pixelsPerSecond, width, zoom };
    // Nothing to keep in place before the first measurement, or when nothing was scaled.
    if (
      !element ||
      before.width === 0 ||
      before.pixelsPerSecond === pixelsPerSecond
    )
      return;
    // A zoom keeps the time under the pointer (or the middle of the view) in place; a change of width alone
    // keeps the time at the left edge in place.
    const zoomed = before.zoom !== zoom;
    const offset = zoomed
      ? (anchor.current?.offset ?? element.clientWidth / 2)
      : 0;
    const time =
      zoomed && anchor.current
        ? anchor.current.time
        : (element.scrollLeft + offset - PAD) / before.pixelsPerSecond;
    anchor.current = null;
    element.scrollLeft = PAD + time * pixelsPerSecond - offset;
  }, [pixelsPerSecond, width, zoom]);

  /** Zooms to `next`, around the time under `clientX` if given. */
  const zoomTo = (next: number, clientX?: number) => {
    const element = scroller.current;
    if (element && clientX !== undefined) {
      const offset = clientX - element.getBoundingClientRect().left;
      anchor.current = {
        offset,
        time:
          (element.scrollLeft + offset - PAD) / latest.current.pixelsPerSecond,
      };
    }
    latest.current.onZoomChange(clampZoom(next));
  };

  // Pinching, or the wheel with Ctrl held (which is how a trackpad pinch arrives), zooms. The wheel has to be
  // listened to natively: React's listener cannot stop the page from zooming.
  useEffect(() => {
    const element = scroller.current;
    if (!element) return;
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey) return;
      event.preventDefault();
      zoomTo(
        latest.current.zoom *
          Math.exp(Math.min(Math.max(-event.deltaY * 0.008, -0.5), 0.5)),
        event.clientX,
      );
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
    // `zoomTo` reads only refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width > 0]);

  const fingers = useRef(new Map<number, number>());
  const pinch = useRef<{ distance: number; zoom: number } | null>(null);
  const spread = () => {
    const [a, b] = [...fingers.current.values()];
    return a !== undefined && b !== undefined ? Math.abs(a - b) : 0;
  };

  /** Follows the pointer across the window until it is released, so a drag survives leaving the canvas. */
  const follow = (
    stage: Konva.Stage | null,
    onMove: (time: number, event: PointerEvent) => void,
    onEnd?: () => void,
  ) => {
    if (!stage) return;
    const left = stage.container().getBoundingClientRect().left;
    const timeAt = (clientX: number) =>
      (clientX - left - PAD) / latest.current.pixelsPerSecond;
    // The resize cursor stays for the whole drag, even where the pointer has left the canvas.
    const releaseCursor = holdPageCursor("ew-resize");
    const move = (event: PointerEvent) => onMove(timeAt(event.clientX), event);
    const end = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      releaseCursor();
      onEnd?.();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    return timeAt;
  };

  const scrub = (
    stage: Konva.Stage | null,
    event: Konva.KonvaEventObject<PointerEvent>,
  ) => {
    // The playhead moves in steps of a tenth of a second.
    const timeAt = follow(stage, (time) => playhead.seek(roundTime(time)));
    if (timeAt) playhead.seek(roundTime(timeAt(event.evt.clientX)));
  };

  const controller = useMemo<ClipController>(() => {
    /** The times a clip's edge can lock onto: the ends of the design, the playhead and the other clips' edges. */
    const linesFor = (id: string) => [
      0,
      latest.current.duration,
      latest.current.playhead.time,
      ...latest.current.objects
        .filter((other) => other.id !== id)
        .flatMap((other) => [other.start, endOf(other)]),
    ];
    const threshold = () => SNAP_DISTANCE / latest.current.pixelsPerSecond;
    const showSpan = (timing: Timing | null) =>
      readout.current?.show(
        timing && {
          start: timing.start,
          end: endOf(timing),
          length: timing.duration,
        },
      );

    return {
      select: (id) => latest.current.onSelect(id),
      snapMove: (object, start, free) => {
        const lines = free ? [] : linesFor(object.id);
        const byStart = snapTime(start, lines, threshold());
        const byEnd =
          snapTime(start + object.duration, lines, threshold()) -
          object.duration;
        const at = [byStart, byEnd].reduce(
          (best, candidate) =>
            Math.abs(candidate - start) < Math.abs(best - start)
              ? candidate
              : best,
          start,
        );
        const timing = moveClip(object, at, latest.current.duration);
        showSpan({ ...object, ...timing });
        return timing.start;
      },
      commitMove: (object, start) => {
        const timing = moveClip(object, start, latest.current.duration);
        showSpan(null);
        latest.current.onChange({ ...object, ...timing });
      },
      startResize: (object, edge, event) => {
        event.cancelBubble = true;
        latest.current.onSelect(object.id);
        const lines = linesFor(object.id);
        let result: Timing | null = null;
        follow(
          tracksRef.current,
          (time, pointer) => {
            const at = snapTime(time, pointer.altKey ? [] : lines, threshold());
            result =
              edge === "start"
                ? resizeClipStart(object, at)
                : resizeClipEnd(object, at, latest.current.duration);
            setDraft({ id: object.id, ...result });
            showSpan({ ...object, ...result });
          },
          () => {
            setDraft(null);
            showSpan(null);
            if (result) latest.current.onChange({ ...object, ...result });
          },
        );
      },
    };
    // `follow` reads only refs and stable setters; the controller must keep its identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The playhead is moved on the nodes, with no render.
  useLayoutEffect(() => {
    const place = (time: number) => {
      const x = PAD + time * pixelsPerSecond;
      // While playing, the view follows the playhead when it reaches the edge of it.
      const view = scroller.current;
      if (view && playhead.playing) {
        if (
          x > view.scrollLeft + view.clientWidth - 24 ||
          x < view.scrollLeft
        ) {
          view.scrollLeft = Math.max(0, x - 24);
        }
      }
      rulerHead.current?.x(x);
      tracksHead.current?.x(x);
      rulerHead.current?.getLayer()?.batchDraw();
      tracksHead.current?.getLayer()?.batchDraw();
    };
    place(playhead.time);
    return playhead.subscribe(place);
  }, [playhead, pixelsPerSecond, contentWidth]);

  // Scrolling the rows moves their group on the canvas; React is told only when a different row comes into view.
  const onScroll = (event: UIEvent<HTMLDivElement>) => {
    const top = event.currentTarget.scrollTop;
    rowsGroup.current?.y(-top);
    rowsGroup.current?.getLayer()?.batchDraw();
    setFirstRow(Math.floor(top / ROW));
  };

  // A selected object's row is brought into view, so choosing an object on the canvas shows where it is.
  useEffect(() => {
    const element = verticalScroller.current;
    const index = rows.findIndex((object) => object.id === selectedId);
    if (!element || index < 0) return;
    const top = index * ROW;
    if (top < element.scrollTop) element.scrollTop = top;
    else if (top + ROW > element.scrollTop + element.clientHeight) {
      element.scrollTop = top + ROW - element.clientHeight;
    }
  }, [selectedId, rows, width > 0]);

  const from = Math.max(0, firstRow - OVERSCAN_ROWS);
  const shown = rows.slice(
    from,
    firstRow + MAX_VISIBLE_ROWS + 1 + OVERSCAN_ROWS,
  );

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
          className="overflow-x-auto"
          onPointerDownCapture={(event) => {
            fingers.current.set(event.pointerId, event.clientX);
            if (fingers.current.size === 2) {
              pinch.current = { distance: spread(), zoom };
            }
          }}
          onPointerMoveCapture={(event) => {
            if (!fingers.current.has(event.pointerId)) return;
            fingers.current.set(event.pointerId, event.clientX);
            if (fingers.current.size !== 2 || !pinch.current) return;
            const middle =
              [...fingers.current.values()].reduce((a, b) => a + b, 0) / 2;
            zoomTo(
              pinch.current.zoom * (spread() / pinch.current.distance),
              middle,
            );
          }}
          onPointerUpCapture={(event) => {
            fingers.current.delete(event.pointerId);
            pinch.current = null;
          }}
          onPointerCancelCapture={(event) => {
            fingers.current.delete(event.pointerId);
            pinch.current = null;
          }}
        >
          <div style={{ width: contentWidth }}>
            <Stage
              ref={rulerRef}
              width={contentWidth}
              height={RULER}
              className="cursor-ew-resize touch-none"
              onPointerDown={(event) => scrub(rulerRef.current, event)}
            >
              <RulerTicks
                duration={total}
                pixelsPerSecond={pixelsPerSecond}
                fontFamily={fontFamily}
              />
              <DurationHandle
                duration={total}
                pixelsPerSecond={pixelsPerSecond}
                onPointerDown={(event) => {
                  // Pulled out or in, the end of the design changes the length of the whole timeline.
                  event.cancelBubble = true;
                  let latestDuration = duration;
                  follow(
                    rulerRef.current,
                    (time) => {
                      latestDuration = Math.min(
                        Math.max(roundTime(time), MIN_DURATION),
                        MAX_DURATION,
                      );
                      setDraftDuration(latestDuration);
                      readout.current?.show({ length: latestDuration });
                    },
                    () => {
                      setDraftDuration(null);
                      readout.current?.show(null);
                      if (latestDuration !== duration)
                        onDurationChange(latestDuration);
                    },
                  );
                }}
              />
              <Layer listening={false}>
                <Group ref={rulerHead}>
                  <Line
                    points={[0, 0, 0, RULER]}
                    stroke={PLAYHEAD}
                    strokeWidth={2}
                  />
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
                  <Stage
                    ref={tracksRef}
                    width={contentWidth}
                    height={viewportHeight}
                    className="touch-pan-y"
                    onPointerDown={(event) => {
                      // A press on empty track moves the playhead there; a clip handles its own presses.
                      if (event.target === event.target.getStage())
                        scrub(tracksRef.current, event);
                    }}
                  >
                    <GridLines
                      duration={total}
                      pixelsPerSecond={pixelsPerSecond}
                      height={viewportHeight}
                      width={contentWidth}
                    />
                    <Layer>
                      <Group ref={rowsGroup}>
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
                        ref={tracksHead}
                        points={[0, 0, 0, viewportHeight]}
                        stroke={PLAYHEAD}
                        strokeWidth={2}
                      />
                    </Layer>
                  </Stage>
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

/**
 * Every clip, for the keyboard and screen readers, which cannot reach the canvas. It is rendered again only when
 * the objects change, not when the rows are scrolled.
 */
const ClipList = memo(function ClipList({
  objects,
  onSelect,
}: {
  objects: readonly DesignObject[];
  onSelect: (id: string) => void;
}) {
  const { t } = useAppTranslate();
  return (
    <ul className="sr-only">
      {objects.map((object) => (
        <li key={object.id}>
          <button type="button" onClick={() => onSelect(object.id)}>
            {t("features.studioV2.timeline.clip", {
              name: definitionOf(object).describe(object),
              start: formatTime(object.start),
              end: formatTime(endOf(object)),
            })}
          </button>
        </li>
      ))}
    </ul>
  );
});
