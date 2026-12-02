import { memo } from "react";
import { Group, Rect, Shape } from "react-konva";
import type Konva from "konva";

import { ROW } from "../model/timeline-layout";
import type { Timing } from "../model/timeline";
import {
  BAR,
  BAR_HEIGHT,
  BAR_INSET,
  BAR_SELECTED,
  BAR_TEXT,
  HANDLE,
  HANDLE_COLOR,
  PAD,
} from "../model/timeline-style";
import { definitionOf, type DesignObject } from "../objects/registry";
import { cursorProps, setStageCursor, stopBubbling } from "./stage-cursor";

/** What a clip's row can ask of the timeline. Its identity never changes, so a row is rendered only for itself. */
export interface ClipController {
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
export const ClipRow = memo(function ClipRow({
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
