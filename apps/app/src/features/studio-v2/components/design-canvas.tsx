import { useEffect, useRef, useState } from "react";
import { Layer, Line, Rect, Stage, Transformer } from "react-konva";
import type Konva from "konva";

import type { DesignDocument } from "../model/document";
import {
  boundsOf,
  snapBounds,
  snapResize,
  type Box,
  type Guide,
} from "../model/snapping";
import { definitionOf, type DesignObject } from "../objects/registry";
import { ObjectNode } from "./object-node";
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
const GUIDE_COLOR = "#f43f5e";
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
  const [guides, setGuides] = useState<Guide[]>([]);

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

  // What the selected object allows, from its kind: the handles follow it.
  const rules = selected ? definitionOf(selected).transform : undefined;

  // Dragging: lock to the canvas and to the other objects, and show what it locked to.
  const snap = (object: DesignObject, position: { x: number; y: number }) => {
    const others = objects
      .filter((other) => other.id !== object.id)
      .map(boundsOf);
    const result = snapBounds(
      boundsOf({ ...object, ...position }),
      others,
      { width, height },
      SNAP_DISTANCE / scale,
    );
    setGuides(result.guides);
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
      objects.filter((other) => other.id !== selected?.id).map(boundsOf),
      { width, height },
      SNAP_DISTANCE / scale,
    );
    setGuides(result.guides);
    const { box } = result;
    return {
      ...box,
      x: box.x * scale,
      y: box.y * scale,
      width: box.width * scale,
      height: box.height * scale,
    };
  };

  const deselectOnBackground = (event: Konva.KonvaEventObject<Event>) => {
    if (event.target.name() === "background") onSelect(null);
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
            <Layer>
              <Rect
                name="background"
                width={width}
                height={height}
                fill="#ffffff"
              />
              {objects.map((object) => (
                <ObjectNode
                  key={object.id}
                  object={object}
                  onSelect={onSelect}
                  onChange={onObjectChange}
                  onMove={snap}
                  onMoveEnd={() => setGuides([])}
                />
              ))}
              {guides.map(({ axis, position }) => (
                <Line
                  key={`${axis}-${position}`}
                  points={
                    axis === "x"
                      ? [position, 0, position, height]
                      : [0, position, width, position]
                  }
                  stroke={GUIDE_COLOR}
                  // The stage is scaled down to fit; the line is kept a hair's width on screen.
                  strokeWidth={1.5 / scale}
                  listening={false}
                />
              ))}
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
                onTransformEnd={() => setGuides([])}
              />
            </Layer>
          </Stage>
        </figure>
      ) : null}
    </div>
  );
}
