import { useLayoutEffect, type RefObject } from "react";
import type Konva from "konva";

import type { DesignDocument } from "../model/document";
import type { DesignObject } from "../objects/registry";
import type { Playhead } from "./use-playhead";
import { REST_POSE, hasAnimation, poseAt } from "../model/animation/pose";
import { setLayerTime } from "../model/design-clock";
import { bandAt, boundariesOf, isVisibleAt } from "../model/timeline";
import { definitionOf } from "../objects/registry";
import { previewCaptionFps } from "../services/engine-capability";

interface Input {
  objects: DesignDocument["objects"];
  selected: DesignObject | undefined;
  duration: number;
  playhead: Playhead | null;
  /** The time to draw at while the canvas does not follow the playhead. */
  restTime: number;
  layerRef: RefObject<Konva.Layer | null>;
  ghostRef: RefObject<Konva.Group | null>;
  transformerRef: RefObject<Konva.Transformer | null>;
  /** The stage is asleep (the play surface is shown): nothing is applied or drawn until it wakes. */
  suspended?: boolean;
}

/**
 * Objects are on the canvas only while the playhead is within their clip. The playhead moves every frame while
 * playing, so the nodes are shown and hidden directly, and a layer is redrawn only when something changed.
 */
export function useCanvasPlayback({
  objects,
  selected,
  duration,
  playhead,
  restTime,
  layerRef,
  ghostRef,
  transformerRef,
  suspended = false,
}: Input) {
  useLayoutEffect(() => {
    if (suspended) return;
    const layer = layerRef.current;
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

    // Non-video live objects (captions) depend on time directly; videos call batchDraw when a new frame arrives.
    const timed = objects.filter(
      (object) => object.kind !== "video" && definitionOf(object).live,
    );
    const captionFps = previewCaptionFps();
    let lastCaptionTick = -1;
    const redrawTimed = (time: number) => {
      setLayerTime(layer, time);
      if (!timed.some((object) => isVisibleAt(object, time, duration))) return;
      if (playhead?.playing) {
        const tick = Math.floor(time * captionFps);
        if (tick === lastCaptionTick) return;
        lastCaptionTick = tick;
      } else {
        lastCaptionTick = -1;
      }
      layer.batchDraw();
    };

    const frame = (time: number) => {
      apply(time);
      applyPoses(time);
      redrawTimed(time);
    };
    frame(playhead?.time ?? restTime);
    // Waking from the play surface: the stage shows the latest video frame again.
    layer.batchDraw();
    if (!playhead) return;
    const stopTime = playhead.subscribe(frame);
    const stopState = playhead.subscribeState(() => applyPoses(playhead.time));
    return () => {
      stopTime();
      stopState();
    };
  }, [
    objects,
    selected,
    duration,
    playhead,
    restTime,
    layerRef,
    ghostRef,
    transformerRef,
    suspended,
  ]);
}
