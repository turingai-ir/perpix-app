import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Group, Layer, Stage, Transformer } from "react-konva";
import type Konva from "konva";

import type { DesignDocument } from "../model/document";
import { COARSE_POINTER } from "../model/pointer";
import {
  boundsOf,
  snapBounds,
  snapResize,
  type Box,
  type Bounds,
} from "../model/snapping";
import { definitionOf, type DesignObject } from "../objects/registry";
import type { Playhead } from "../hooks/use-playhead";
import { REST_POSE, hasAnimation, poseAt } from "../model/animation/pose";
import { bandAt, boundariesOf, isVisibleAt } from "../model/timeline";
import { ObjectGhost } from "./object-ghost";
import { ObjectNode, type ObjectController } from "./object-node";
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
/** How strongly the part of a selected object beyond the paper shows. */
const OVERFLOW_OPACITY = 0.5;
/** Larger than any screen, for the regions outside the paper. */
const FAR = 100_000;
/** The paper is artwork, not UI, so it is white in every theme. */
const PAPER_COLOR = "#ffffff";
const SELECTION_COLOR = "#3b82f6";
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

  // The paper sits in the middle of the working area; the stage covers the whole area, so what hangs over the
  // paper's edge can be drawn.
  const paper = { width: width * scale, height: height * scale };
  const offset = {
    x: (area.width - paper.width) / 2 + OVERSCAN,
    y: (area.height - paper.height) / 2 + OVERSCAN,
  };

  // Objects are on the canvas only while the playhead is within their clip. The playhead moves every frame while
  // playing, so the nodes are shown and hidden directly, and a layer is redrawn only when something changed.
  useLayoutEffect(() => {
    const layer = objectsLayerRef.current;
    const transformer = transformerRef.current;
    if (!layer) return;
    const byId = new Map(objects.map((object) => [object.id, object]));
    const boundaries = boundariesOf(objects, duration);
    // What is visible is the same within a stretch between two clip edges, so a frame inside the stretch that
    // was last applied has nothing to do.
    let applied = -1;
    const apply = (time: number) => {
      const band = bandAt(boundaries, time);
      if (band === applied) return;
      applied = band;
      let changed = false;
      for (const node of layer.getChildren()) {
        const object = byId.get(node.id());
        if (!object) continue;
        const visible = !playhead || isVisibleAt(object, time, duration);
        if (node.visible() !== visible) {
          node.visible(visible);
          changed = true;
        }
      }
      if (changed) layer.batchDraw();

      // The handles and the ghost of the selected object are there only while the object is.
      const ghost = ghostRef.current;
      if (selected && ghost && transformer) {
        const visible = !playhead || isVisibleAt(selected, time, duration);
        if (ghost.visible() !== visible || transformer.visible() !== visible) {
          ghost.visible(visible);
          transformer.visible(visible);
          ghost.getLayer()?.batchDraw();
          transformer.getLayer()?.batchDraw();
        }
      }
    };

    // Entrances and exits move the nodes while the design plays; stopped, every object rests where it was put,
    // so editing it is editing the value it has. Only the objects that have an animation are visited.
    const animated = objects.filter(hasAnimation);
    const nodes = new Map<string, Konva.Node>();
    for (const node of layer.getChildren()) nodes.set(node.id(), node);
    const applyPoses = (time: number) => {
      const live = playhead?.playing ?? false;
      let moved = false;
      for (const object of animated) {
        const node = nodes.get(object.id);
        if (!node) continue;
        const pose = live ? poseAt(object, time) : REST_POSE;
        const opacity = object.opacity * pose.opacity;
        const x = object.x + pose.dx;
        const y = object.y + pose.dy;
        if (node.x() !== x || node.y() !== y) {
          node.position({ x, y });
          moved = true;
        }
        if (node.opacity() !== opacity) {
          node.opacity(opacity);
          moved = true;
        }
        if (node.scaleX() !== pose.scale) {
          node.scale({ x: pose.scale, y: pose.scale });
          moved = true;
        }
      }
      if (moved) layer.batchDraw();
    };

    const frame = (time: number) => {
      apply(time);
      applyPoses(time);
    };
    frame(playhead?.time ?? 0);
    if (!playhead) return;
    const stopTime = playhead.subscribe(frame);
    const stopState = playhead.subscribeState(() => applyPoses(playhead.time));
    return () => {
      stopTime();
      stopState();
    };
  }, [objects, selected, duration, playhead]);

  // The handles follow the selected object, and so does its ghost beyond the paper: while the object is being
  // moved or resized, Konva's own events carry its position to the ghost, with no React render in between.
  useLayoutEffect(() => {
    const transformer = transformerRef.current;
    const stage = stageRef.current;
    if (!transformer || !stage) return;
    const node = selected
      ? stage.findOne((candidate: Konva.Node) => candidate.id() === selected.id)
      : undefined;
    transformer.nodes(node ? [node] : []);
    transformer.getLayer()?.batchDraw();

    const ghost = ghostRef.current;
    if (!node || !ghost) return;
    const follow = () => {
      ghost.position(node.position());
      ghost.rotation(node.rotation());
      ghost.scale(node.scale());
      ghost.getLayer()?.batchDraw();
    };
    follow();
    node.on("dragmove.ghost transform.ghost", follow);
    return () => {
      node.off(".ghost");
    };
  }, [selected, objects, scale]);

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

  // Resizing: the edges being dragged lock to the lines too. The transformer works in the stage's pixels, which start
  // beyond the paper, and the lines are in canvas pixels, so the box is converted both ways.
  const snapResizeBox = (previous: Box, next: Box): Box => {
    const minimum = (rules?.minSize ?? 0) * scale;
    if (next.width < minimum || next.height < minimum) return previous;
    const toCanvas = (box: Box): Box => ({
      ...box,
      x: (box.x - offset.x) / scale,
      y: (box.y - offset.y) / scale,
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
      x: box.x * scale + offset.x,
      y: box.y * scale + offset.y,
      width: box.width * scale,
      height: box.height * scale,
    };
  };

  // The frames get one controller for good, which reads the latest of what it needs: a frame handed new functions
  // on every render would have to render every time, with the editor, for every object on the canvas.
  const latest = useRef({ onSelect, onObjectChange, snap, beginGesture });
  useLayoutEffect(() => {
    latest.current = { onSelect, onObjectChange, snap, beginGesture };
  });
  const controller = useMemo<ObjectController>(
    () => ({
      select: (id) => latest.current.onSelect(id),
      change: (object) => latest.current.onObjectChange(object),
      moveStart: (id) => latest.current.beginGesture(id),
      move: (object, position) => latest.current.snap(object, position),
      moveEnd: () => guides.current?.show([]),
    }),
    [],
  );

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
                <Transformer
                  ref={transformerRef}
                  keepRatio={rules?.keepRatio ?? true}
                  rotateEnabled={rules?.rotate ?? true}
                  flipEnabled={false}
                  enabledAnchors={
                    rules?.keepRatio === false ? ALL_ANCHORS : CORNER_ANCHORS
                  }
                  anchorSize={COARSE_POINTER ? 22 : 14}
                  anchorCornerRadius={COARSE_POINTER ? 11 : 7}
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
          </div>
        </figure>
      ) : null}
    </div>
  );
}
