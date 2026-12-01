import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Group, Layer, Line, Rect, Stage, Text } from "react-konva";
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
import { MAX_VISIBLE_ROWS, ROW, RULER } from "../model/timeline-layout";
import { definitionOf, type DesignObject } from "../objects/registry";

/** Room before the start and after the end of the design, so their handles can be reached. */
const PAD = 14;
/** More room after the end, for the last label of the ruler. */
const PAD_END = 30;
const BAR_INSET = 4;
const HANDLE = 16;
/** The fewest pixels a second may be given when the tracks have to scroll sideways. */
const MIN_PIXELS_PER_SECOND = 24;
/** How close, in screen pixels, a clip's edge has to come to a line to lock onto it. */
const SNAP_DISTANCE = 6;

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

/**
 * The timeline: a ruler and one row per object, with each object's clip on its row. The clip can be dragged to
 * move it and pulled by its ends to change its length, and the ruler (or any empty part of the tracks) can be
 * dragged to move the playhead. It is all painted on canvases, and the playhead is moved on them directly.
 */
export function TimelineTracks({
  objects,
  duration,
  selectedId,
  playhead,
  onSelect,
  onChange,
}: TimelineTracksProps) {
  const { t } = useAppTranslate();
  const [boxRef, width] = useWidth();
  const rulerRef = useRef<Konva.Stage>(null);
  const tracksRef = useRef<Konva.Stage>(null);
  const rulerHead = useRef<Konva.Group>(null);
  const tracksHead = useRef<Konva.Line>(null);
  // What is being dragged right now, so only this component renders while it is, not the whole editor.
  const [draft, setDraft] = useState<({ id: string } & Timing) | null>(null);

  const pixelsPerSecond = Math.max(
    MIN_PIXELS_PER_SECOND,
    (width - PAD - PAD_END) / duration,
  );
  const contentWidth = Math.max(
    width,
    duration * pixelsPerSecond + PAD + PAD_END,
  );
  // The top layer is the first row, as in other editors.
  const rows = [...objects].reverse();
  const height = Math.max(rows.length, 1) * ROW;
  const font =
    typeof document === "undefined"
      ? "sans-serif"
      : getComputedStyle(document.body).fontFamily;

  const timeToX = (time: number) => PAD + time * pixelsPerSecond;
  const fontFamily = font;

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
  }, [playhead, pixelsPerSecond, contentWidth, height]);

  /** Follows the pointer across the window until it is released, so a drag survives leaving the canvas. */
  const follow = (
    stage: Konva.Stage | null,
    onMove: (time: number) => void,
    onEnd?: () => void,
  ) => {
    if (!stage) return;
    const left = stage.container().getBoundingClientRect().left;
    const timeAt = (clientX: number) =>
      (clientX - left - PAD) / pixelsPerSecond;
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

  /** The times a clip's edge can lock onto: the ends of the design, the playhead and the other clips' edges. */
  const linesFor = (id: string) => [
    0,
    duration,
    playhead.time,
    ...objects.filter((o) => o.id !== id).flatMap((o) => [o.start, endOf(o)]),
  ];

  const commit = (object: DesignObject, timing: Timing | null) => {
    setDraft(null);
    if (timing) onChange({ ...object, ...timing });
  };

  const startResize =
    (object: DesignObject, edge: "start" | "end") =>
    (event: Konva.KonvaEventObject<PointerEvent>) => {
      event.cancelBubble = true;
      onSelect(object.id);
      const lines = linesFor(object.id);
      const threshold = SNAP_DISTANCE / pixelsPerSecond;
      let latest: Timing | null = null;
      follow(
        tracksRef.current,
        (time) => {
          const at = snapTime(time, lines, threshold);
          latest =
            edge === "start"
              ? resizeClipStart(object, at)
              : resizeClipEnd(object, at, duration);
          setDraft({ id: object.id, ...latest });
        },
        () => commit(object, latest),
      );
    };

  const ticks = Array.from(
    { length: Math.floor(duration) + 1 },
    (_, second) => second,
  );
  const labelEvery = pixelsPerSecond >= 40 ? 1 : pixelsPerSecond >= 20 ? 2 : 5;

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
              <Layer listening={false}>
                {ticks.map((second) => (
                  <Group key={second} x={timeToX(second)}>
                    <Line
                      points={[
                        0,
                        RULER - (second % labelEvery === 0 ? 10 : 5),
                        0,
                        RULER,
                      ]}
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
              style={{ maxHeight: MAX_VISIBLE_ROWS * ROW }}
            >
              <Stage
                ref={tracksRef}
                width={contentWidth}
                height={height}
                className="touch-pan-y"
                onPointerDown={(event) => {
                  // A press on empty track moves the playhead there; a clip handles its own presses.
                  if (event.target === event.target.getStage())
                    scrub(tracksRef.current, event);
                }}
              >
                <Layer listening={false}>
                  {ticks.map((second) => (
                    <Line
                      key={second}
                      points={[timeToX(second), 0, timeToX(second), height]}
                      stroke={GRID}
                      strokeWidth={1}
                    />
                  ))}
                </Layer>
                <Layer>
                  {rows.map((object, index) => {
                    const timing = draft?.id === object.id ? draft : object;
                    const w = timing.duration * pixelsPerSecond;
                    const selected = object.id === selectedId;
                    const label = definitionOf(object).describe(object);
                    return (
                      <Group
                        key={object.id}
                        x={timeToX(timing.start)}
                        y={index * ROW + BAR_INSET}
                        draggable
                        dragBoundFunc={function (this: Konva.Node, position) {
                          const furthest = timeToX(
                            Math.max(0, duration - timing.duration),
                          );
                          return {
                            x: Math.min(Math.max(position.x, PAD), furthest),
                            y: this.absolutePosition().y,
                          };
                        }}
                        onPointerDown={() => onSelect(object.id)}
                        onDragMove={(event) => {
                          const start =
                            (event.target.x() - PAD) / pixelsPerSecond;
                          const lines = linesFor(object.id);
                          const threshold = SNAP_DISTANCE / pixelsPerSecond;
                          const byStart = snapTime(start, lines, threshold);
                          const byEnd =
                            snapTime(
                              start + object.duration,
                              lines,
                              threshold,
                            ) - object.duration;
                          const at = [byStart, byEnd].reduce(
                            (best, candidate) =>
                              Math.abs(candidate - start) <
                              Math.abs(best - start)
                                ? candidate
                                : best,
                            start,
                          );
                          const next = moveClip(object, at, duration);
                          event.target.x(timeToX(next.start));
                          setDraft({ id: object.id, ...next });
                        }}
                        onDragEnd={() =>
                          commit(object, draft?.id === object.id ? draft : null)
                        }
                      >
                        <Rect
                          width={w}
                          height={ROW - 2 * BAR_INSET}
                          cornerRadius={8}
                          fill={selected ? BAR_SELECTED : BAR}
                        />
                        <Text
                          x={HANDLE}
                          y={0}
                          width={Math.max(0, w - 2 * HANDLE)}
                          height={ROW - 2 * BAR_INSET}
                          text={label}
                          fontSize={12}
                          fontFamily={fontFamily}
                          fill={BAR_TEXT}
                          verticalAlign="middle"
                          wrap="none"
                          ellipsis
                          listening={false}
                        />
                        {[0, 1].map((side) => (
                          <Group key={side}>
                            <Rect
                              x={side === 0 ? 0 : w - HANDLE}
                              width={HANDLE}
                              height={ROW - 2 * BAR_INSET}
                              fill="transparent"
                              onPointerDown={startResize(
                                object,
                                side === 0 ? "start" : "end",
                              )}
                            />
                            <Rect
                              x={side === 0 ? 5 : w - 8}
                              y={(ROW - 2 * BAR_INSET) / 2 - 7}
                              width={3}
                              height={14}
                              cornerRadius={2}
                              fill={HANDLE_COLOR}
                              listening={false}
                            />
                          </Group>
                        ))}
                      </Group>
                    );
                  })}
                </Layer>
                <Layer listening={false}>
                  <Line
                    ref={tracksHead}
                    points={[0, 0, 0, height]}
                    stroke={PLAYHEAD}
                    strokeWidth={2}
                  />
                </Layer>
              </Stage>
            </div>
          </div>
        </div>
      ) : null}
      {/* The clips for the keyboard and screen readers; the canvas cannot be reached by either. */}
      <ul className="sr-only">
        {rows.map((object) => (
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
    </div>
  );
}
