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
import type { Playhead } from "../hooks/use-playhead";
import {
  endOf,
  formatTime,
  moveClip,
  resizeClipEnd,
  resizeClipStart,
  snapTime,
  type Timing,
} from "../model/timeline";
import {
  MAX_VISIBLE_ROWS,
  ROW,
  RULER,
  tracksHeight,
} from "../model/timeline-layout";
import { definitionOf, type DesignObject } from "../objects/registry";

/** Room before the start of the design, so its first handle can be reached. */
const PAD = 14;
/** More room after the end, for the last label of the ruler. */
const PAD_END = 30;
const BAR_INSET = 4;
const BAR_HEIGHT = ROW - 2 * BAR_INSET;
const HANDLE = 16;
/** The fewest pixels a second may be given when the tracks have to scroll sideways. */
const MIN_PIXELS_PER_SECOND = 24;
/** How close, in screen pixels, a clip's edge has to come to a line to lock onto it. */
const SNAP_DISTANCE = 6;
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

interface TimelineTracksProps {
  objects: readonly DesignObject[];
  duration: number;
  selectedId: string | null;
  playhead: Playhead;
  onSelect: (id: string) => void;
  onChange: (object: DesignObject) => void;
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
}: TicksProps & { height: number }) {
  return (
    <Layer listening={false}>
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

/** What a clip's row can ask of the timeline. Its identity never changes, so a row is rendered only for itself. */
interface ClipController {
  select: (id: string) => void;
  /** Where a clip dragged to start at `start` should land, locked onto the lines nearby. */
  snapMove: (object: DesignObject, start: number) => number;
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
      onDragMove={(event) => {
        // The clip is moved on its node; React is told only when the drag is over.
        const start = (event.target.x() - PAD) / pixelsPerSecond;
        const snapped = controller.snapMove(object, start);
        event.target.x(PAD + snapped * pixelsPerSecond);
      }}
      onDragEnd={(event) =>
        controller.commitMove(
          object,
          (event.target.x() - PAD) / pixelsPerSecond,
        )
      }
    >
      {/* The bar, its grips and its label are drawn in one go: a bar is four nodes, not a dozen. */}
      <Shape
        width={width}
        height={BAR_HEIGHT}
        listening
        sceneFunc={(context) => {
          // A rounded bar.
          const r = 8;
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
          context.fillRect(5, BAR_HEIGHT / 2 - 7, 3, 14);
          context.fillRect(width - 8, BAR_HEIGHT / 2 - 7, 3, 14);

          // The label, clipped to what is between the grips.
          context.save();
          context.beginPath();
          context.rect(HANDLE, 0, Math.max(0, width - 2 * HANDLE), BAR_HEIGHT);
          context.clip();
          context.setAttr("fillStyle", BAR_TEXT);
          context.setAttr("font", `12px ${fontFamily}`);
          context.setAttr("textBaseline", "middle");
          context.fillText(label, HANDLE, BAR_HEIGHT / 2);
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
          x={edge === "start" ? 0 : width - HANDLE}
          width={HANDLE}
          height={BAR_HEIGHT}
          fill="transparent"
          onPointerDown={(event) => controller.startResize(object, edge, event)}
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
}: TimelineTracksProps) {
  const [boxRef, width] = useWidth();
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

  const pixelsPerSecond = Math.max(
    MIN_PIXELS_PER_SECOND,
    (width - PAD - PAD_END) / duration,
  );
  const contentWidth = Math.max(
    width,
    duration * pixelsPerSecond + PAD + PAD_END,
  );
  // The top layer is the first row, as in other editors.
  const rows = useMemo(() => [...objects].reverse(), [objects]);
  const viewportHeight = tracksHeight(rows.length);
  const contentHeight = Math.max(rows.length, 1) * ROW;

  // What the clips' handlers need, kept where they can read it without being rebuilt: a row that is handed a new
  // function every render has to render every time.
  const latest = useRef({
    objects,
    duration,
    pixelsPerSecond,
    onSelect,
    onChange,
    playhead,
  });
  useLayoutEffect(() => {
    latest.current = {
      objects,
      duration,
      pixelsPerSecond,
      onSelect,
      onChange,
      playhead,
    };
  });

  /** Follows the pointer across the window until it is released, so a drag survives leaving the canvas. */
  const follow = (
    stage: Konva.Stage | null,
    onMove: (time: number) => void,
    onEnd?: () => void,
  ) => {
    if (!stage) return;
    const left = stage.container().getBoundingClientRect().left;
    const timeAt = (clientX: number) =>
      (clientX - left - PAD) / latest.current.pixelsPerSecond;
    const move = (event: PointerEvent) => onMove(timeAt(event.clientX));
    const end = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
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
    const timeAt = follow(stage, playhead.seek);
    if (timeAt) playhead.seek(timeAt(event.evt.clientX));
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

    return {
      select: (id) => latest.current.onSelect(id),
      snapMove: (object, start) => {
        const lines = linesFor(object.id);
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
        return moveClip(object, at, latest.current.duration).start;
      },
      commitMove: (object, start) => {
        const timing = moveClip(object, start, latest.current.duration);
        latest.current.onChange({ ...object, ...timing });
      },
      startResize: (object, edge, event) => {
        event.cancelBubble = true;
        latest.current.onSelect(object.id);
        const lines = linesFor(object.id);
        let result: Timing | null = null;
        follow(
          tracksRef.current,
          (time) => {
            const at = snapTime(time, lines, threshold());
            result =
              edge === "start"
                ? resizeClipStart(object, at)
                : resizeClipEnd(object, at, latest.current.duration);
            setDraft({ id: object.id, ...result });
          },
          () => {
            setDraft(null);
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

  const from = Math.max(0, firstRow - OVERSCAN_ROWS);
  const shown = rows.slice(
    from,
    firstRow + MAX_VISIBLE_ROWS + 1 + OVERSCAN_ROWS,
  );

  return (
    <div
      ref={boxRef}
      className="w-full"
      dir="ltr"
      data-testid="timeline"
      data-pixels-per-second={pixelsPerSecond}
    >
      {width > 0 ? (
        <div className="overflow-x-auto">
          <div style={{ width: contentWidth }}>
            <Stage
              ref={rulerRef}
              width={contentWidth}
              height={RULER}
              className="touch-none"
              onPointerDown={(event) => scrub(rulerRef.current, event)}
            >
              <RulerTicks
                duration={duration}
                pixelsPerSecond={pixelsPerSecond}
                fontFamily={fontFamily}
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
                      duration={duration}
                      pixelsPerSecond={pixelsPerSecond}
                      height={viewportHeight}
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
                            duration={duration}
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
      <ClipList objects={shown} onSelect={onSelect} />
    </div>
  );
}

/** The clips for the keyboard and screen readers, near the rows in view; the canvas can be reached by neither. */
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
