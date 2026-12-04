import { useEffect, useRef } from "react";
import { Group, Layer, Stage } from "react-konva";
import type Konva from "konva";

import type { DesignDocument } from "../model/document";
import { definitionOf, type DesignObject } from "../objects/registry";
import type { Playhead } from "../hooks/use-playhead";
import { useCanvasPlayback } from "../hooks/use-canvas-playback";
import { useCanvasSnapping } from "../hooks/use-canvas-snapping";
import { useElementSize } from "../hooks/use-element-size";
import { useSelectionHandles } from "../hooks/use-selection-handles";
import { ObjectGhost } from "./object-ghost";
import { ObjectNode } from "./object-node";
import { SelectionTransformer } from "./selection-transformer";
import { SnapGuides } from "./snap-guides";

/**
 * Phones draw at three device pixels to a CSS pixel; the canvas looks the same at two and costs less than half
 * as much to paint.
 */
const MAX_PIXEL_RATIO = 2;
/** How strongly the part of a selected object beyond the paper shows. */
const OVERFLOW_OPACITY = 0.5;
/** Larger than any screen, for the regions outside the paper. */
const FAR = 100_000;
/** The paper is artwork, not UI, so it is white in every theme. */
const PAPER_COLOR = "#ffffff";
/** Breathing room kept around the canvas inside its area, in screen pixels. */
const MARGIN = 16;
/**
 * How far the stage reaches beyond the working area on every side, in screen pixels, so that what hangs over the
 * paper has room to show. The screen's edge clips whatever goes further.
 */
const OVERSCAN = 96;

interface DesignCanvasProps {
  width: number;
  height: number;
  objects: DesignDocument["objects"];
  selected: DesignObject | undefined;
  onSelect: (id: string | null) => void;
  onObjectChange: (object: DesignObject) => void;
  label: string;
  /** The time the design is at: only the objects that are on at that time are shown. Without one, all are. */
  playhead: Playhead | null;
  /** How long the design runs, in seconds. */
  duration: number;
}

/** Everything but the paper, as four bands around it: the region the ghost of a selected object may fill. */
const clipOutsidePaper =
  (width: number, height: number) => (context: Konva.Context) => {
    context.rect(-FAR, -FAR, width + 2 * FAR, FAR);
    context.rect(-FAR, height, width + 2 * FAR, FAR);
    context.rect(-FAR, 0, FAR, height);
    context.rect(width, 0, FAR, height);
  };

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
  playhead,
  duration,
}: DesignCanvasProps) {
  const [areaRef, area] = useElementSize<HTMLDivElement>();
  const stageRef = useRef<Konva.Stage>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const ghostRef = useRef<Konva.Group>(null);
  const objectsLayerRef = useRef<Konva.Layer>(null);
  const pixelRatio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);

  const scale = Math.min(
    Math.max(area.width - MARGIN * 2, 0) / width,
    Math.max(area.height - MARGIN * 2, 0) / height,
  );

  // The paper sits in the middle of the working area; the stage covers the whole area, so what hangs over the
  // paper's edge can be drawn.
  const paper = { width: width * scale, height: height * scale };
  const offset = {
    x: (area.width - paper.width) / 2 + OVERSCAN,
    y: (area.height - paper.height) / 2 + OVERSCAN,
  };

  useCanvasPlayback({
    objects,
    selected,
    duration,
    playhead,
    layerRef: objectsLayerRef,
    ghostRef,
    transformerRef,
  });
  useSelectionHandles({
    selected,
    objects,
    scale,
    stageRef,
    transformerRef,
    ghostRef,
  });

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    for (const layer of stage.getLayers()) {
      layer.getCanvas().setPixelRatio(pixelRatio);
      layer.batchDraw();
    }
  }, [pixelRatio, scale]);

  // Objects are kept as bitmaps while they move, at about the screen's own resolution. The resolution moves in
  // half steps, so a small change of the canvas's size (the timeline opening beside it) keeps the bitmaps and
  // does not make every object draw itself again.
  const cachePixelRatio = Math.min(
    MAX_PIXEL_RATIO,
    Math.max(0.5, Math.ceil(scale * pixelRatio * 2) / 2),
  );

  // What the selected object allows, from its kind: the handles follow it.
  const rules = selected ? definitionOf(selected).transform : undefined;
  const { guides, controller, beginGesture, endGesture, snapResizeBox } =
    useCanvasSnapping({
      width,
      height,
      objects,
      scale,
      offset,
      rules,
      onSelect,
      onObjectChange,
    });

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
          className="relative shadow-popover"
          style={{
            width: paper.width,
            height: paper.height,
            backgroundColor: PAPER_COLOR,
          }}
        >
          {/* The stage is the whole working area, laid over the paper. */}
          <div className="absolute" style={{ left: -offset.x, top: -offset.y }}>
            <Stage
              ref={stageRef}
              width={area.width + 2 * OVERSCAN}
              height={area.height + 2 * OVERSCAN}
              x={offset.x}
              y={offset.y}
              scaleX={scale}
              scaleY={scale}
              onPointerDown={deselectOnBackground}
            >
              {/* Layers, so a drag repaints only what moves: the paper, a DOM element, never does. */}
              <Layer
                ref={objectsLayerRef}
                clipX={0}
                clipY={0}
                clipWidth={width}
                clipHeight={height}
              >
                {objects.map((object) => (
                  <ObjectNode
                    key={object.id}
                    object={object}
                    cachePixelRatio={cachePixelRatio}
                    controller={controller}
                    selected={object.id === selected?.id}
                  />
                ))}
              </Layer>
              {/* The selected object, dimmed and only where the paper is not. */}
              <Layer listening={false} opacity={OVERFLOW_OPACITY}>
                {selected ? (
                  <Group clipFunc={clipOutsidePaper(width, height)}>
                    <ObjectGhost
                      ref={ghostRef}
                      object={selected}
                      cachePixelRatio={cachePixelRatio}
                    />
                  </Group>
                ) : null}
              </Layer>
              <Layer>
                <SnapGuides
                  handle={guides}
                  width={width}
                  height={height}
                  scale={scale}
                />
                <SelectionTransformer
                  ref={transformerRef}
                  rules={rules}
                  boundBoxFunc={snapResizeBox}
                  onTransformStart={() => selected && beginGesture(selected.id)}
                  onTransformEnd={endGesture}
                />
              </Layer>
            </Stage>
          </div>
        </figure>
      ) : null}
    </div>
  );
}
