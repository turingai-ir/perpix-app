import type { Application, ImageSource, Sprite } from "pixi.js";

import { poseAt } from "../model/animation/pose";
import { paintBackground, type Background } from "../model/background";
import { isVisibleAt } from "../model/timeline";
import { paintOf } from "../objects/painters";
import type { DesignObject } from "../objects/registry";
import { displayCanvas } from "../objects/video/video-display";

export interface PixiLiveOverride {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

interface ObjectEntry {
  kind: DesignObject["kind"];
  sprite: Sprite;
  source: ImageSource;
  canvas: HTMLCanvasElement;
  appearanceKey: string;
  lastCaptionMs: number;
}

export interface PixiSurfaceRenderer {
  render: (
    time: number,
    playing: boolean,
    editingId: string | null,
    override: PixiLiveOverride | null,
    videoChanged: boolean,
  ) => void;
  resize: (
    pixelWidth: number,
    pixelHeight: number,
    designWidth: number,
  ) => void;
  setDocument: (
    objects: readonly DesignObject[],
    background: Background,
    duration: number,
    timed: boolean,
  ) => void;
  dispose: () => void;
}

const appearanceKeyOf = (object: DesignObject): string => {
  if (object.kind === "video") return object.id;
  if (object.kind === "caption") return `${object.width}x${object.height}`;
  const {
    x: _x,
    y: _y,
    rotation: _r,
    start: _s,
    duration: _d,
    opacity: _o,
    animation: _a,
    ...look
  } = object;
  return JSON.stringify(look);
};

const paintOffscreenObject = (
  canvas: HTMLCanvasElement,
  object: DesignObject,
  time: number,
  pixelRatio: number,
) => {
  const targetWidth = Math.max(1, Math.round(object.width * pixelRatio));
  const targetHeight = Math.max(1, Math.round(object.height * pixelRatio));
  if (canvas.width !== targetWidth) canvas.width = targetWidth;
  if (canvas.height !== targetHeight) canvas.height = targetHeight;
  const context = canvas.getContext("2d");
  if (!context) return;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.clearRect(0, 0, object.width, object.height);
  paintOf(object).paint(context, object, time);
};

/**
 * GPU-backed PixiJS v8 renderer for the studio canvas: each object is a `Sprite` in `app.stage`,
 * static text/icon textures are cached on the GPU, and video frames update via `ImageSource.update()`.
 */
export async function createPixiSurfaceRenderer(
  canvas: HTMLCanvasElement,
  designWidth: number,
  designHeight: number,
  pixelWidth: number,
  pixelHeight: number,
): Promise<PixiSurfaceRenderer> {
  const { Application, ImageSource, Sprite, Texture } = await import("pixi.js");
  const app: Application = new Application();
  await app.init({
    canvas,
    width: pixelWidth,
    height: pixelHeight,
    preference: "webgl",
    autoStart: false,
    antialias: true,
    resolution: 1,
    preserveDrawingBuffer: true,
    backgroundAlpha: 0,
  });

  let scale = pixelWidth / designWidth;
  app.stage.scale.set(scale);

  const bgCanvas = document.createElement("canvas");
  bgCanvas.width = designWidth;
  bgCanvas.height = designHeight;
  const bgSource = new ImageSource({ resource: bgCanvas });
  const bgSprite = new Sprite(new Texture({ source: bgSource }));
  bgSprite.width = designWidth;
  bgSprite.height = designHeight;
  app.stage.addChild(bgSprite);

  const entries = new Map<string, ObjectEntry>();
  let currentObjects: readonly DesignObject[] = [];
  let currentDuration = 0;
  let currentTimed = true;
  let bgKey = "";
  let disposed = false;

  const paintBg = (background: Background) => {
    const nextKey = JSON.stringify(background);
    if (nextKey === bgKey) return;
    bgKey = nextKey;
    const ctx = bgCanvas.getContext("2d", { alpha: false });
    if (!ctx) return;
    paintBackground(ctx, background, designWidth, designHeight);
    bgSource.update();
  };

  const disposeEntry = (entry: ObjectEntry) => {
    app.stage.removeChild(entry.sprite);
    entry.sprite.destroy({ texture: true, textureSource: true });
    if (entry.kind !== "video") {
      entry.canvas.width = 0;
      entry.canvas.height = 0;
    }
  };

  const syncSource = (entry: ObjectEntry) => {
    if (entry.canvas.width <= 0 || entry.canvas.height <= 0) return;
    if (
      entry.source.pixelWidth !== entry.canvas.width ||
      entry.source.pixelHeight !== entry.canvas.height
    ) {
      entry.source.destroy();
      entry.source = new ImageSource({ resource: entry.canvas });
      const oldTex = entry.sprite.texture;
      entry.sprite.texture = new Texture({ source: entry.source });
      oldTex.destroy(false);
    } else {
      entry.source.update();
    }
  };

  const syncObjects = (objects: readonly DesignObject[]) => {
    const wanted = new Set(objects.map((o) => o.id));
    for (const [id, entry] of entries) {
      if (!wanted.has(id)) {
        disposeEntry(entry);
        entries.delete(id);
      }
    }

    objects.forEach((object, index) => {
      let entry = entries.get(object.id);
      const key = appearanceKeyOf(object);
      if (entry && entry.kind !== object.kind) {
        disposeEntry(entry);
        entries.delete(object.id);
        entry = undefined;
      }

      if (!entry) {
        const objCanvas =
          object.kind === "video"
            ? displayCanvas(object.id)
            : document.createElement("canvas");
        if (object.kind !== "video") {
          paintOffscreenObject(objCanvas, object, 0, Math.max(1, scale));
        }
        const source = new ImageSource({ resource: objCanvas });
        const sprite = new Sprite(new Texture({ source }));
        sprite.anchor.set(0.5);
        entry = {
          kind: object.kind,
          sprite,
          source,
          canvas: objCanvas,
          appearanceKey: key,
          lastCaptionMs: -1,
        };
        entries.set(object.id, entry);
      } else if (object.kind !== "video" && entry.appearanceKey !== key) {
        entry.appearanceKey = key;
        entry.lastCaptionMs = -1;
        if (object.kind !== "caption") {
          paintOffscreenObject(entry.canvas, object, 0, Math.max(1, scale));
          syncSource(entry);
        }
      }

      // Keep z-order aligned with document.objects (after background at index 0).
      const targetIndex = index + 1;
      if (entry.sprite.parent !== app.stage) {
        app.stage.addChildAt(
          entry.sprite,
          Math.min(targetIndex, app.stage.children.length),
        );
      } else if (app.stage.getChildIndex(entry.sprite) !== targetIndex) {
        app.stage.setChildIndex(
          entry.sprite,
          Math.min(targetIndex, app.stage.children.length - 1),
        );
      }
    });
  };

  return {
    setDocument: (objects, background, duration, timed) => {
      if (disposed) return;
      currentObjects = objects;
      currentDuration = duration;
      currentTimed = timed;
      paintBg(background);
      syncObjects(objects);
    },
    resize: (nextPixelWidth, nextPixelHeight, nextDesignWidth) => {
      if (disposed) return;
      app.renderer.resize(nextPixelWidth, nextPixelHeight);
      scale = nextPixelWidth / nextDesignWidth;
      app.stage.scale.set(scale);
      for (const object of currentObjects) {
        if (object.kind === "text" || object.kind === "icon") {
          const entry = entries.get(object.id);
          if (!entry) continue;
          paintOffscreenObject(entry.canvas, object, 0, Math.max(1, scale));
          syncSource(entry);
        }
      }
    },
    render: (time, playing, editingId, override, videoChanged) => {
      if (disposed) return;
      for (const object of currentObjects) {
        const entry = entries.get(object.id);
        if (!entry) continue;
        const visible =
          object.id !== editingId &&
          (!currentTimed || isVisibleAt(object, time, currentDuration));
        entry.sprite.visible = visible;
        if (!visible) continue;

        if (object.kind === "video") {
          if (videoChanged) syncSource(entry);
        } else if (object.kind === "caption") {
          const timeMs = Math.round(time * 1000);
          if (entry.lastCaptionMs !== timeMs) {
            entry.lastCaptionMs = timeMs;
            paintOffscreenObject(
              entry.canvas,
              object,
              time,
              Math.max(1, scale),
            );
            syncSource(entry);
          }
        }

        const effective =
          override && override.id === object.id
            ? { ...object, ...override }
            : object;
        const pose = playing ? poseAt(effective, time) : null;
        const dx = pose?.dx ?? 0;
        const dy = pose?.dy ?? 0;
        const poseScale = pose?.scale ?? 1;
        const poseOpacity = pose?.opacity ?? 1;

        entry.sprite.position.set(effective.x + dx, effective.y + dy);
        entry.sprite.rotation = (effective.rotation * Math.PI) / 180;
        entry.sprite.width = effective.width * poseScale;
        entry.sprite.height = effective.height * poseScale;
        entry.sprite.alpha = effective.opacity * poseOpacity;
      }
      app.renderer.render(app.stage);
    },
    dispose: () => {
      if (disposed) return;
      disposed = true;
      for (const entry of entries.values()) disposeEntry(entry);
      entries.clear();
      bgSprite.destroy({ texture: true, textureSource: true });
      bgCanvas.width = 0;
      bgCanvas.height = 0;
      app.destroy(false, { children: true });
    },
  };
}
