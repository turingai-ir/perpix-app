import { useEffect, useRef, useState } from "react";
import { Layer, Rect, Stage, Transformer } from "react-konva";
import type Konva from "konva";

import type { DesignDocument } from "../model/document";
import {
  boundsOf,
  snapBounds,
  snapResize,
  type Box,
  type Bounds,
} from "../model/snapping";
import { definitionOf, type DesignObject } from "../objects/registry";
import { ObjectNode } from "./object-node";
import { SnapGuides, type SnapGuidesHandle } from "./snap-guides";
const CORNER_ANCHORS = ["top-left", "top-right", "bottom-left", "bottom-right"];
const ALL_ANCHORS = [
  ...CORNER_ANCHORS,
  "top-center",
  "middle-left",
  "middle-right",
  "bottom-center",
];
/** How close, in screen pixels, a dragged object has to come to a line for it to lock on. */
const SNAP_DISTANCE = 6;
/** A turn locks to these angles, a few degrees either side. */
const ROTATION_SNAPS = [0, 45, 90, 135, 180, 225, 270, 315];
const ROTATION_SNAP_TOLERANCE = 5;
/**
 * Phones draw at three device pixels to a CSS pixel; the canvas looks the same at two and costs less than half
 * as much to paint.
 */
const MAX_PIXEL_RATIO = 2;
const SELECTION_COLOR = "#3b82f6";
/** Breathing room kept around the canvas inside its area, in screen pixels. */
const MARGIN = 16;

interface DesignCanvasProps {
  width: number;
  height: number;
  objects: DesignDocument["objects"];
  selected: DesignObject | undefined;
  onSelect: (id: string | null) => void;
  onObjectChange: (object: DesignObject) => void;
  label: string;
}

/** The size of an element, kept up to date as it is resized. */
function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      setSize({
        width: entry.contentRect.width,
        height: entry.contentRect.height,
      });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, size] as const;
}

/**
 * The canvas: a stage the size of the design, drawn smaller to fit the screen. Everything on it is in canvas
 * pixels, so what is saved does not depend on the screen it was made on.
 */
export function DesignCanvas({
  width,
  height,
  objects,
  selected,
  onSelect,
  onObjectChange,
  label,
}: DesignCanvasProps) {
  const [areaRef, area] = useElementSize<HTMLDivElement>();
  const stageRef = useRef<Konva.Stage>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const guides = useRef<SnapGuidesHandle>(null);
  // What the object being moved can lock to. It does not change during a gesture, so it is worked out once at
  // the start of it, not on every frame.
  const targets = useRef<Bounds[]>([]);
  const pixelRatio = Math.min(
    typeof window === "undefined" ? 1 : window.devicePixelRatio,
    MAX_PIXEL_RATIO,
  );

  const scale = Math.min(
    Math.max(area.width - MARGIN * 2, 0) / width,
    Math.max(area.height - MARGIN * 2, 0) / height,
  );

  useEffect(() => {
    const transformer = transformerRef.current;
    const stage = stageRef.current;
    if (!transformer || !stage) return;
    const node = selected
      ? stage.findOne((candidate: Konva.Node) => candidate.id() === selected.id)
      : undefined;
    transformer.nodes(node ? [node] : []);
    transformer.getLayer()?.batchDraw();
  }, [selected, objects, scale]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    for (const layer of stage.getLayers()) {
      layer.getCanvas().setPixelRatio(pixelRatio);
      layer.batchDraw();
    }
  }, [pixelRatio, scale]);

  // Objects are kept as bitmaps while they move; one at the screen's own resolution is as sharp as it can show.
  const cachePixelRatio = Math.min(
    MAX_PIXEL_RATIO,
    Math.max(0.5, scale * pixelRatio),
  );

  const beginGesture = (id: string) => {
    targets.current = objects.filter((other) => other.id !== id).map(boundsOf);
  };

  // What the selected object allows, from its kind: the handles follow it.
  const rules = selected ? definitionOf(selected).transform : undefined;

  // Dragging: lock to the canvas and to the other objects, and show what it locked to.
  const snap = (object: DesignObject, position: { x: number; y: number }) => {
    const result = snapBounds(
      boundsOf({ ...object, ...position }),
      targets.current,
      { width, height },
      SNAP_DISTANCE / scale,
    );
    guides.current?.show(result.guides);
    return { x: position.x + result.dx, y: position.y + result.dy };
  };

  // Resizing: the edges being dragged lock to the lines too. The transformer works in screen pixels, the lines
  // are in canvas pixels, so the box is converted both ways.
  const snapResizeBox = (previous: Box, next: Box): Box => {
    const minimum = (rules?.minSize ?? 0) * scale;
    if (next.width < minimum || next.height < minimum) return previous;
    const toCanvas = (box: Box): Box => ({
      ...box,
      x: box.x / scale,
      y: box.y / scale,
      width: box.width / scale,
      height: box.height / scale,
    });
    const result = snapResize(
      toCanvas(previous),
      toCanvas(next),
      rules?.keepRatio ?? true,
      targets.current,
      { width, height },
      SNAP_DISTANCE / scale,
    );
    guides.current?.show(result.guides);
    const { box } = result;
    return {
      ...box,
      x: box.x * scale,
      y: box.y * scale,
      width: box.width * scale,
      height: box.height * scale,
    };
  };

  // The background is not listening, so a press on empty canvas hits nothing but the stage itself.
  const deselectOnBackground = (event: Konva.KonvaEventObject<Event>) => {
    if (event.target === event.target.getStage()) onSelect(null);
  };

  return (
    <div
      ref={areaRef}
      className="flex size-full items-center justify-center"
      data-testid="design-canvas-area"
    >
      {scale > 0 ? (
        <figure
          aria-label={label}
          className="shadow-popover"
          style={{ width: width * scale, height: height * scale }}
        >
          <Stage
            ref={stageRef}
            width={width * scale}
            height={height * scale}
            scaleX={scale}
            scaleY={scale}
            onPointerDown={deselectOnBackground}
          >
            {/* Three layers, so a drag repaints only what moves: the paper never does. */}
            <Layer listening={false}>
              <Rect width={width} height={height} fill="#ffffff" />
            </Layer>
            <Layer>
              {objects.map((object) => (
                <ObjectNode
                  key={object.id}
                  object={object}
                  cachePixelRatio={cachePixelRatio}
                  onSelect={onSelect}
                  onChange={onObjectChange}
                  onMoveStart={beginGesture}
                  onMove={snap}
                  onMoveEnd={() => guides.current?.show([])}
                />
              ))}
            </Layer>
            <Layer>
              <SnapGuides
                handle={guides}
                width={width}
                height={height}
                scale={scale}
              />
              <Transformer
                ref={transformerRef}
                keepRatio={rules?.keepRatio ?? true}
                rotateEnabled={rules?.rotate ?? true}
                flipEnabled={false}
                enabledAnchors={
                  rules?.keepRatio === false ? ALL_ANCHORS : CORNER_ANCHORS
                }
                anchorSize={14}
                anchorCornerRadius={7}
                borderStroke={SELECTION_COLOR}
                anchorStroke={SELECTION_COLOR}
                anchorStrokeWidth={2}
                borderStrokeWidth={1.5}
                rotationSnaps={ROTATION_SNAPS}
                rotationSnapTolerance={ROTATION_SNAP_TOLERANCE}
                boundBoxFunc={snapResizeBox}
                onTransformStart={() => selected && beginGesture(selected.id)}
                onTransformEnd={() => guides.current?.show([])}
              />
            </Layer>
          </Stage>
        </figure>
      ) : null}
    </div>
  );
}
