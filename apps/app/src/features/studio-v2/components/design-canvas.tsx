import { useEffect, useRef, useState } from "react";
import { Layer, Rect, Stage, Transformer } from "react-konva";
import type Konva from "konva";

import type { DesignDocument } from "../model/document";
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
                boundBoxFunc={(previous, next) =>
                  next.width < (rules?.minSize ?? 0) * scale ? previous : next
                }
              />
            </Layer>
          </Stage>
        </figure>
      ) : null}
    </div>
  );
}
