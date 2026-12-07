import { useRef } from "react";
import { Layer, Stage } from "react-konva";
import type Konva from "konva";
import { backgroundCss, type Background } from "../model/background";

import type { DesignDocument } from "../model/document";
import { definitionOf, type DesignObject } from "../objects/registry";
import type { Playhead } from "../hooks/use-playhead";
import { usePlaying } from "../hooks/use-playhead";
import { useCanvasPlayback } from "../hooks/use-canvas-playback";
import { OVERSCAN, useCanvasFit } from "../hooks/use-canvas-fit";
import { useCanvasSnapping } from "../hooks/use-canvas-snapping";
import { useElementSize } from "../hooks/use-element-size";
import { useSelectionHandles } from "../hooks/use-selection-handles";
import { useThumbnailCapture } from "../hooks/use-thumbnail-capture";
import { useVideoPlayback } from "../hooks/use-video-playback";
import { ObjectNode } from "./object-node";
import { OverflowGhostLayer } from "./overflow-ghost-layer";
import { SelectionTransformer } from "./selection-transformer";
import { SnapGuides } from "./snap-guides";

interface DesignCanvasProps {
  /** The design on the canvas: its videos' files are kept with it. */
  designId: string;
  width: number;
  height: number;
  objects: DesignDocument["objects"];
  selected: DesignObject | undefined;
  /** The video that may be dragged, if the user turned its move button on. */
  movingId: string | null;
  onSelect: (id: string | null) => void;
  onObjectChange: (object: DesignObject) => void;
  label: string;
  background: Background;
  /** The time the design is at: only the objects that are on at that time are shown. Without one, all are. */
  playhead: Playhead | null;
  /** The editor's playhead even while the canvas does not follow it, for the videos' sound in a preview. */
  clock: Playhead;
  /** How long the design runs, in seconds. */
  duration: number;
}

/**
 * The canvas: a stage the size of the design, drawn smaller to fit the screen. Everything on it is in canvas
 * pixels, so what is saved does not depend on the screen it was made on.
 */
export function DesignCanvas({
  designId,
  width,
  height,
  objects,
  selected,
  movingId,
  onSelect,
  onObjectChange,
  label,
  background,
  playhead,
  clock,
  duration,
}: DesignCanvasProps) {
  const [areaRef, area] = useElementSize<HTMLDivElement>();
  const stageRef = useRef<Konva.Stage>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const ghostRef = useRef<Konva.Group>(null);
  const objectsLayerRef = useRef<Konva.Layer>(null);
  const playing = usePlaying(clock);
  const { scale, paper, offset, cachePixelRatio } = useCanvasFit({
    area,
    width,
    height,
    stageRef,
    playing,
  });

  useThumbnailCapture({
    designId,
    layerRef: objectsLayerRef,
    width,
    height,
    scale,
    offset,
    objects,
    background,
    duration,
    following: playhead,
    clock,
  });
  useCanvasPlayback({
    objects,
    selected,
    duration,
    playhead,
    restTime: clock.time,
    layerRef: objectsLayerRef,
    ghostRef,
    transformerRef,
  });
  useVideoPlayback({
    designId,
    objects,
    playhead: clock,
    timed: playhead !== null,
    duration,
    layerRef: objectsLayerRef,
  });
  useSelectionHandles({
    selected,
    objects,
    scale,
    stageRef,
    transformerRef,
    ghostRef,
  });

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
            // The paper is artwork, not UI: its background is the design's in every theme.
            background: backgroundCss(background),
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
                    movable={object.id === movingId}
                  />
                ))}
              </Layer>
              <OverflowGhostLayer
                ghostRef={ghostRef}
                selected={selected}
                width={width}
                height={height}
                cachePixelRatio={cachePixelRatio}
              />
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
