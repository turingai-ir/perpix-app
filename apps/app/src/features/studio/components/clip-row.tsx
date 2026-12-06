import { memo } from "react";
import { Group, Rect, Shape } from "react-konva";
import type Konva from "konva";

import type { Filmstrip } from "../hooks/use-filmstrips";
import { ROW } from "../model/timeline-layout";
import { MAX_DURATION, type Timing } from "../model/timeline";
import {
  BAR_HEIGHT,
  BAR_INSET,
  CLIP_COLORS,
  CLIP_FALLBACK,
  HANDLE,
  MEDIA_REACH,
  PAD,
} from "../model/timeline-style";
import { definitionOf, type DesignObject } from "../objects/registry";
import { paintClip } from "./clip-paint";
import { cursorProps, setStageCursor, stopBubbling } from "./stage-cursor";

/** What a clip's row can ask of the timeline. Its identity never changes, so a row is rendered only for itself. */
export interface ClipController {
  select: (id: string) => void;
  /** Where a clip dragged to start at `start` should land, locked onto the lines nearby unless `free`. */
  snapMove: (object: DesignObject, start: number, free: boolean) => number;
  /** A clip let go at `start`, on row `row` (0 is the top). */
  commitMove: (object: DesignObject, start: number, row: number) => void;
  /** Scrolls the timeline when a drag comes near its edge; the pixels it scrolled. */
  autoScroll: (clientX: number) => number;
  /** The number of rows, which bounds where a clip can be dragged to. */
  rowCount: () => number;
  startResize: (
    object: DesignObject,
    edge: "start" | "end",
    event: Konva.KonvaEventObject<PointerEvent>,
  ) => void;
}

interface ClipRowProps {
  object: DesignObject;
  /** The timing to draw: the object's own, or what is being dragged (with a video's offset into its file). */
  timing: Timing & { offset?: number };
  index: number;
  selected: boolean;
  pixelsPerSecond: number;
  fontFamily: string;
  controller: ClipController;
  filmstrip?: Filmstrip;
}

const rowOf = (y: number) => Math.round((y - BAR_INSET) / ROW);

/** One object's clip. It is rendered again only when its own timing, selection or scale changes. */
export const ClipRow = memo(function ClipRow({
  object,
  timing,
  index,
  selected,
  pixelsPerSecond,
  fontFamily,
  controller,
  filmstrip,
}: ClipRowProps) {
  const width = timing.duration * pixelsPerSecond;
  const label = definitionOf(object).describe(object);
  // A clip can be carried past the design's end, which grows to hold it.
  const furthest =
    PAD + Math.max(0, MAX_DURATION - timing.duration) * pixelsPerSecond;
  // A very short clip has less room than the handles ask for, and they give way, so that it can still be moved.
  const handle = Math.min(HANDLE, Math.max(8, width / 3));
  const offset = object.kind === "video" ? (timing.offset ?? object.offset) : 0;
  // A selected video shows the whole of its file, faded, around its clip: how far its edges can be pulled.
  const reach =
    object.kind === "video" && selected
      ? {
          x: -offset * pixelsPerSecond,
          width: object.mediaDuration * pixelsPerSecond,
        }
      : null;
  const frames = filmstrip?.place(offset, timing.duration, pixelsPerSecond);

  return (
    <Group
      id={object.id}
      x={PAD + timing.start * pixelsPerSecond}
      y={index * ROW + BAR_INSET}
      draggable
      dragBoundFunc={function (this: Konva.Node, position) {
        // Sideways along the time; up and down across the rows, to another layer.
        const origin = this.getParent()?.getAbsolutePosition().y ?? 0;
        const lowest = (controller.rowCount() - 1) * ROW + BAR_INSET;
        const y = position.y - origin;
        // The position is in the page's terms, and the canvas is moved along the timeline.
        const along = this.getStage()?.x() ?? 0;
        return {
          x: Math.min(Math.max(position.x - along, PAD), furthest) + along,
          y: origin + Math.min(Math.max(y, BAR_INSET), lowest),
        };
      }}
      onPointerDown={() => controller.select(object.id)}
      onDragStart={(event) => {
        setStageCursor(event.target, "grabbing");
        event.target.moveToTop();
      }}
      onDragMove={(event) => {
        // The clip is moved on its node; React is told only when the drag is over. Holding Alt turns the
        // locking onto other clips off. Near the edge of the view the timeline scrolls, and the clip with it.
        const scrolled = controller.autoScroll(event.evt.clientX);
        if (scrolled) event.target.x(event.target.x() + scrolled);
        const start = (event.target.x() - PAD) / pixelsPerSecond;
        const snapped = controller.snapMove(object, start, event.evt.altKey);
        event.target.x(PAD + snapped * pixelsPerSecond);
      }}
      onDragEnd={(event) => {
        setStageCursor(event.target, "grab");
        const row = rowOf(event.target.y());
        // The node goes back to its own row; a new layer, if any, comes back from the document.
        event.target.y(index * ROW + BAR_INSET);
        controller.commitMove(
          object,
          (event.target.x() - PAD) / pixelsPerSecond,
          row,
        );
      }}
    >
      {reach ? (
        <Rect
          x={reach.x}
          width={reach.width}
          height={BAR_HEIGHT}
          cornerRadius={8}
          fill={MEDIA_REACH}
          listening={false}
        />
      ) : null}
      <Shape
        width={width}
        height={BAR_HEIGHT}
        listening
        {...cursorProps("grab")}
        sceneFunc={(context) =>
          paintClip(context, {
            width,
            color: CLIP_COLORS[object.kind] ?? CLIP_FALLBACK,
            selected,
            handle,
            label,
            fontFamily,
            filmstrip: frames,
          })
        }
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
