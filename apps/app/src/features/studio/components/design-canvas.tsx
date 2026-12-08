import { useEffect, useLayoutEffect, useRef } from "react";
import { Layer, Stage } from "react-konva";
import type Konva from "konva";
import { VideoCameraIcon } from "@phosphor-icons/react";
import { Button } from "@perpix/ui/components/button";
import { Typography } from "@perpix/ui/components/typography";
import { backgroundCss, type Background } from "../model/background";

import type { DesignDocument } from "../model/document";
import { isVisibleAt } from "../model/timeline";
import { CanvasCaptionWordEditor } from "../objects/caption/canvas-caption-word-editor";
import type { CaptionObject } from "../objects/caption/caption-model";
import { captionWordAt } from "../objects/caption/caption-painter";
import { definitionOf, type DesignObject } from "../objects/registry";
import { CanvasTextEditor } from "../objects/text/canvas-text-editor";
import type { TextObject } from "../objects/text/text-model";
import type { Playhead } from "../hooks/use-playhead";
import { usePlaying } from "../hooks/use-playhead";
import { useCanvasPlayback } from "../hooks/use-canvas-playback";
import { OVERSCAN, useCanvasFit } from "../hooks/use-canvas-fit";
import { useCanvasSnapping } from "../hooks/use-canvas-snapping";
import { useElementSize } from "../hooks/use-element-size";
import { useSelectionHandles } from "../hooks/use-selection-handles";
import { useThumbnailCapture } from "../hooks/use-thumbnail-capture";
import { useVideoPlayback } from "../hooks/use-video-playback";
import { setCaptionPreview } from "../objects/caption/caption-preview";
import { previewCaptionFps } from "../services/engine-capability";
import { PERF_WANTED, recordLayerDraw } from "../services/playback-stats";
import { PlaySurface } from "./play-surface";
import { ObjectNode } from "./object-node";
import { OverflowGhostLayer } from "./overflow-ghost-layer";
import { SelectionTransformer } from "./selection-transformer";
import { SnapGuides } from "./snap-guides";

export interface CaptionWordTarget {
  captionId: string;
  wordIndex: number;
  box: { x: number; y: number; width: number; height: number };
  fontSize: number;
}

interface DesignCanvasProps {
  /** The design on the canvas: its videos' files are kept with it. */
  designId: string;
  width: number;
  height: number;
  objects: DesignDocument["objects"];
  selected: DesignObject | undefined;
  /** The video that may be dragged, if the user turned its move button on. */
  movingId: string | null;
  editingTextId?: string | null;
  onEditText?: (id: string) => void;
  onCommitText?: (id: string, text: string) => void;
  onCancelEditText?: () => void;
  editingCaptionWord?: CaptionWordTarget | null;
  onEditCaptionWord?: (hit: CaptionWordTarget) => void;
  onCommitCaptionWord?: (
    captionId: string,
    wordIndex: number,
    text: string,
  ) => void;
  onCancelEditCaptionWord?: () => void;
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
  /** Shown centered over an empty canvas so first-time users know adding a video starts the flow. */
  emptyAction?: {
    title: string;
    actionLabel: string;
    onStart: () => void;
  };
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
  editingTextId,
  onEditText,
  onCommitText,
  onCancelEditText,
  editingCaptionWord,
  onEditCaptionWord,
  onCommitCaptionWord,
  onCancelEditCaptionWord,
  onSelect,
  onObjectChange,
  label,
  background,
  playhead,
  clock,
  duration,
  emptyAction,
}: DesignCanvasProps) {
  const [areaRef, area] = useElementSize<HTMLDivElement>();
  const stageRef = useRef<Konva.Stage>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const ghostRef = useRef<Konva.Group>(null);
  const objectsLayerRef = useRef<Konva.Layer>(null);
  const playing = usePlaying(clock);
  const { scale, paper, offset, cachePixelRatio, previewPixelRatio } =
    useCanvasFit({ area, width, height, stageRef, playing });

  // While the design plays, a plain canvas shows it and the stage sleeps.
  const surfacePlayhead = playing && scale > 0 ? playhead : null;
  const surface = surfacePlayhead !== null;

  // Captions are drawn at the size they are shown at, and no more often than the playback draws them.
  useLayoutEffect(() => {
    setCaptionPreview(previewPixelRatio, 1000 / previewCaptionFps());
    if (!surface) objectsLayerRef.current?.batchDraw();
  }, [previewPixelRatio, surface]);

  useEffect(() => {
    const layer = objectsLayerRef.current;
    if (!layer || !PERF_WANTED) return;
    let started = 0;
    layer.on("beforeDraw.perf", () => {
      started = performance.now();
    });
    layer.on("draw.perf", () => recordLayerDraw(performance.now() - started));
    return () => {
      layer.off("beforeDraw.perf draw.perf");
    };
  }, []);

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
    suspended: surface,
  });
  useVideoPlayback({
    designId,
    objects,
    playhead: clock,
    timed: playhead !== null,
    duration,
    layerRef: objectsLayerRef,
    surface,
  });
  const editingText = editingTextId
    ? objects.find(
        (object): object is TextObject =>
          object.kind === "text" && object.id === editingTextId,
      )
    : undefined;

  const editingCaption = editingCaptionWord
    ? objects.find(
        (object): object is CaptionObject =>
          object.kind === "caption" &&
          object.id === editingCaptionWord.captionId,
      )
    : undefined;
  const editingWord =
    editingCaption && editingCaptionWord
      ? editingCaption.words[editingCaptionWord.wordIndex]
      : undefined;

  const hoveringWordRef = useRef(false);
  const hasCaptions = objects.some((object) => object.kind === "caption");

  const hitCaptionWord = (
    renderIfNeeded: boolean,
  ): CaptionWordTarget | null => {
    if (!scale || !hasCaptions) return null;
    const pointer = stageRef.current?.getPointerPosition();
    if (!pointer) return null;
    const canvasX = (pointer.x - offset.x) / scale;
    const canvasY = (pointer.y - offset.y) / scale;
    for (let i = objects.length - 1; i >= 0; i--) {
      const object = objects[i];
      if (!object || object.kind !== "caption") continue;
      if (playhead && !isVisibleAt(object, clock.time, duration)) continue;
      const hit = captionWordAt(
        object,
        clock.time,
        canvasX,
        canvasY,
        renderIfNeeded,
      );
      if (hit) {
        return {
          captionId: object.id,
          wordIndex: hit.index,
          box: hit.box,
          fontSize: hit.fontSize,
        };
      }
    }
    return null;
  };

  useSelectionHandles({
    selected: editingText ? undefined : selected,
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
      className="relative flex size-full items-center justify-center"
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
          {surfacePlayhead ? (
            <PlaySurface
              objects={objects}
              background={background}
              duration={duration}
              width={width}
              height={height}
              paper={paper}
              playhead={surfacePlayhead}
            />
          ) : null}
          <div
            className={surface ? "invisible absolute" : "absolute"}
            style={{ left: -offset.x, top: -offset.y }}
          >
            <Stage
              ref={stageRef}
              width={area.width + 2 * OVERSCAN}
              height={area.height + 2 * OVERSCAN}
              x={offset.x}
              y={offset.y}
              scaleX={scale}
              scaleY={scale}
              onPointerDown={deselectOnBackground}
              onClick={() => {
                if (!onEditCaptionWord) return;
                const hit = hitCaptionWord(true);
                if (hit) onEditCaptionWord(hit);
              }}
              onTap={() => {
                if (!onEditCaptionWord) return;
                const hit = hitCaptionWord(true);
                if (hit) onEditCaptionWord(hit);
              }}
              onPointerMove={(event) => {
                if (
                  playing ||
                  !hasCaptions ||
                  event.evt.pointerType === "touch"
                ) {
                  return;
                }
                const container = stageRef.current?.container();
                if (!container) return;
                const hit = onEditCaptionWord ? hitCaptionWord(false) : null;
                if (hit) {
                  hoveringWordRef.current = true;
                  container.style.cursor = "text";
                } else if (hoveringWordRef.current) {
                  hoveringWordRef.current = false;
                  container.style.cursor = "";
                }
              }}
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
                    editing={object.id === editingText?.id}
                    onEdit={onEditText}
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
          {editingText && onCommitText && onCancelEditText ? (
            <CanvasTextEditor
              key={editingText.id}
              object={editingText}
              scale={scale}
              canvasHeight={height}
              onCommit={(text) => onCommitText(editingText.id, text)}
              onCancel={onCancelEditText}
            />
          ) : null}
          {editingCaptionWord &&
          editingWord &&
          onCommitCaptionWord &&
          onCancelEditCaptionWord ? (
            <CanvasCaptionWordEditor
              key={`${editingCaptionWord.captionId}-${editingCaptionWord.wordIndex}`}
              initialText={editingWord.text}
              box={editingCaptionWord.box}
              fontSize={editingCaptionWord.fontSize}
              scale={scale}
              paperWidth={paper.width}
              paperHeight={paper.height}
              onCommit={(text) =>
                onCommitCaptionWord(
                  editingCaptionWord.captionId,
                  editingCaptionWord.wordIndex,
                  text,
                )
              }
              onCancel={onCancelEditCaptionWord}
            />
          ) : null}
        </figure>
      ) : null}
      {objects.length === 0 && emptyAction ? (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
          <div className="pointer-events-auto flex flex-col items-center gap-2 rounded-card glass px-5 py-4 text-center shadow-popover">
            <Typography variant="subhead" weight="medium">
              {emptyAction.title}
            </Typography>
            <Button
              size="sm"
              variant="tinted"
              shape="pill"
              onClick={emptyAction.onStart}
            >
              <VideoCameraIcon aria-hidden />
              {emptyAction.actionLabel}
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
