import { memo, useEffect, useRef, type PointerEvent } from "react";

import type { Filmstrip } from "../hooks/use-filmstrips";
import { COARSE_POINTER } from "../model/pointer";
import { ROW } from "../model/timeline-layout";
import { clipMediaAt, playedUntil, speedOf } from "../model/skips";
import type { Timing } from "../model/timeline";
import {
  BAR_HEIGHT,
  BAR_INSET,
  CLIP_COLORS,
  CLIP_FALLBACK,
  HANDLE,
  HANDLE_REACH,
  MEDIA_REACH,
  PAD,
} from "../model/timeline-style";
import { definitionOf, type DesignObject } from "../objects/registry";
import { paintClip } from "./clip-paint";

/** What a clip's row can ask of the timeline. Its identity never changes, so a row is rendered only for itself. */
export interface ClipController {
  select: (id: string) => void;
  /** Starts dragging a clip horizontally (time) and vertically (layer row). */
  startMove: (
    object: DesignObject,
    index: number,
    element: HTMLDivElement,
    clientX: number,
    clientY: number,
  ) => void;
  startResize: (
    object: DesignObject,
    edge: "start" | "end",
    event: PointerEvent<HTMLDivElement>,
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

const EDGES = ["start", "end"] as const;
const NO_REACH = { side: 0, above: 0 };

/** One object's clip, rendered on a lightweight Canvas 2D inside a positioned DOM container. */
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
  const rowRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const width = Math.max(1, timing.duration * pixelsPerSecond);
  const label = definitionOf(object).describe(object);
  const handle = Math.min(HANDLE, Math.max(8, width / 3));
  const { side, above } = selected ? HANDLE_REACH : NO_REACH;
  const offset = object.kind === "video" ? (timing.offset ?? object.offset) : 0;
  const speed = object.kind === "video" ? speedOf(object) : 1;
  const reach =
    object.kind === "video" && selected
      ? {
          x: (-playedUntil(object.skips, offset) / speed) * pixelsPerSecond,
          width:
            (playedUntil(object.skips, object.mediaDuration) / speed) *
            pixelsPerSecond,
        }
      : null;
  const skips = object.kind === "video" ? object.skips : undefined;
  const frames = filmstrip?.place(
    (seconds) => clipMediaAt({ start: 0, offset, skips, speed }, seconds),
    timing.duration,
    pixelsPerSecond,
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(BAR_HEIGHT * dpr));
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, width, BAR_HEIGHT);
    paintClip(context, {
      width,
      color: CLIP_COLORS[object.kind] ?? CLIP_FALLBACK,
      selected,
      handle,
      label,
      fontFamily,
      filmstrip: frames,
    });
  }, [width, object.kind, selected, handle, label, fontFamily, frames]);

  return (
    <div
      ref={rowRef}
      data-clip-id={object.id}
      data-clip-index={index}
      className="absolute cursor-grab select-none"
      style={{
        left: PAD + timing.start * pixelsPerSecond,
        top: index * ROW + BAR_INSET,
        width,
        height: BAR_HEIGHT,
        // Its handles reach over the clips next to it.
        zIndex: selected ? 1 : undefined,
      }}
      onPointerDown={(event) => {
        // A finger may only be pulling the timeline; a tap or a hold selects (see `startTimelinePan`).
        if (event.pointerType === "touch") return;
        controller.select(object.id);
        event.stopPropagation();
        if (rowRef.current) {
          controller.startMove(
            object,
            index,
            rowRef.current,
            event.clientX,
            event.clientY,
          );
        }
      }}
    >
      {reach ? (
        <div
          className="pointer-events-none absolute top-0 rounded-control"
          style={{
            left: reach.x,
            width: reach.width,
            height: BAR_HEIGHT,
            backgroundColor: MEDIA_REACH,
          }}
        />
      ) : null}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none block"
        style={{ width, height: BAR_HEIGHT }}
      />
      {/* With a finger only the selected clip has edges to pull: others would be resized by pulling the timeline. */}
      {(selected || !COARSE_POINTER ? EDGES : []).map((edge) => (
        <div
          key={edge}
          data-clip-edge={edge}
          className="absolute cursor-ew-resize"
          style={{
            left: edge === "start" ? -side : width - handle,
            top: -above,
            width: handle + side,
            height: BAR_HEIGHT + 2 * above,
          }}
          onPointerDown={(event) => {
            event.stopPropagation();
            controller.startResize(object, edge, event);
          }}
        />
      ))}
    </div>
  );
});
