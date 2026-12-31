import type { Application, FillGradient, ImageSource, Sprite } from "pixi.js";

import { captionPreview } from "../objects/caption/caption-preview";
import { punchScaleAt, shownPoseAt } from "../model/animation/shown-pose";
import type { Background } from "../model/background";
import type { LiveObjectOverride } from "../model/canvas-geometry";
import { clipMediaAt } from "../model/skips";
import { isVisibleAt } from "../model/timeline";
import { paintOf } from "../objects/painters";
import type { DesignObject } from "../objects/registry";
import { drawEpoch } from "../objects/draw-epoch";
import {
  displayCanvas,
  displaySource,
  pixelSizeOf,
} from "../objects/video/video-display";
import { prepareCaptionGaps } from "../model/caption-gaps";
import { createCutouts } from "./pixi-cutout";
import { captionImageAt } from "../objects/caption/caption-painter";
import { shownCaption } from "../objects/caption/highlight/overlay";

interface ObjectEntry {
  kind: DesignObject["kind"];
  sprite: Sprite;
  source: ImageSource;
  canvas: HTMLCanvasElement;
  /** What the texture is uploaded from: `canvas`, or for a video the `<video>` element that plays it. */
  resource: HTMLCanvasElement | HTMLVideoElement;
  appearanceKey: string;
  /** What a caption's picture was made from: a new template, words, or offset asks for a new picture. */
  captionLook: readonly [unknown, unknown, number] | null;
  /** The fonts and pictures that were drawable when its picture was made. */
  fonts: number;
  lastCaptionMs: number;
}

/** The parts of a caption its picture depends on, besides the time. */
const captionLookOf = (object: DesignObject) => {
  if (object.kind !== "caption") return null;
  const { template, words } = shownCaption(object);
  return [template, words, object.offset] as const;
};

const sameLook = (
  a: ObjectEntry["captionLook"],
  b: ObjectEntry["captionLook"],
) =>
  a === b ||
  (a !== null && b !== null && a[0] === b[0] && a[1] === b[1] && a[2] === b[2]);

export interface PixiSurfaceRenderer {
  render: (
    time: number,
    playing: boolean,
    editingId: string | null,
    override: LiveObjectOverride | null,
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
  // The picture's own data is long: its end and length tell one from another.
  if (object.kind === "image") {
    return `${object.width}x${object.height}:${object.src.length}:${object.src.slice(-64)}`;
  }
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
  const { Application, FillGradient, Graphics, ImageSource, Sprite, Texture } =
    await import("pixi.js");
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

  const bgGraphics = new Graphics();
  app.stage.addChild(bgGraphics);

  const entries = new Map<string, ObjectEntry>();
  const cutouts = createCutouts(
    { Sprite, Texture, ImageSource },
    app.stage,
    (sprite) => app.stage.getChildIndex(sprite),
  );
  let currentObjects: readonly DesignObject[] = [];
  let currentDuration = 0;
  let currentTimed = true;
  let bgKey = "";
  let bgGradient: FillGradient | null = null;
  let disposed = false;

  const paintBg = (background: Background) => {
    const nextKey = JSON.stringify(background);
    if (nextKey === bgKey) return;
    bgKey = nextKey;
    bgGradient?.destroy();
    bgGradient = null;
    bgGraphics.clear().rect(0, 0, designWidth, designHeight);
    if (background.kind === "color") {
      bgGraphics.fill(background.color);
      return;
    }
    const radians = (background.angle * Math.PI) / 180;
    const dx = Math.sin(radians);
    const dy = -Math.cos(radians);
    const half = (Math.abs(designWidth * dx) + Math.abs(designHeight * dy)) / 2;
    bgGradient = new FillGradient({
      type: "linear",
      start: {
        x: designWidth / 2 - dx * half,
        y: designHeight / 2 - dy * half,
      },
      end: { x: designWidth / 2 + dx * half, y: designHeight / 2 + dy * half },
      colorStops: [
        { offset: 0, color: background.from },
        { offset: 1, color: background.to },
      ],
      textureSpace: "global",
    });
    bgGraphics.fill(bgGradient);
  };

  const disposeEntry = (entry: ObjectEntry) => {
    app.stage.removeChild(entry.sprite);
    entry.sprite.destroy({ texture: true, textureSource: true });
    if (entry.kind !== "video" && entry.kind !== "caption") {
      entry.canvas.width = 0;
      entry.canvas.height = 0;
    }
  };

  const syncSource = (entry: ObjectEntry) => {
    const { width, height } = pixelSizeOf(entry.resource);
    if (width <= 0 || height <= 0) return;
    if (
      entry.source.resource !== entry.resource ||
      entry.source.pixelWidth !== width ||
      entry.source.pixelHeight !== height
    ) {
      entry.source.destroy();
      entry.source = new ImageSource({ resource: entry.resource });
      const oldTex = entry.sprite.texture;
      entry.sprite.texture = new Texture({ source: entry.source });
      oldTex.destroy(false);
    } else {
      entry.source.update();
    }
  };

  const syncObjects = (objects: readonly DesignObject[]) => {
    cutouts.detach();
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
        const ownsCanvas = object.kind !== "video" && object.kind !== "caption";
        let objCanvas: HTMLCanvasElement;
        if (object.kind === "video") {
          objCanvas = displayCanvas(object.id);
        } else if (ownsCanvas) {
          objCanvas = document.createElement("canvas");
          paintOffscreenObject(objCanvas, object, 0, Math.max(1, scale));
        } else {
          objCanvas = captionImageAt(object, 0);
        }
        const resource =
          object.kind === "video" ? displaySource(object.id) : objCanvas;
        const source = new ImageSource({ resource });
        const sprite = new Sprite(new Texture({ source }));
        sprite.anchor.set(0.5);
        entry = {
          kind: object.kind,
          sprite,
          source,
          canvas: objCanvas,
          resource,
          appearanceKey: key,
          captionLook: captionLookOf(object),
          fonts: drawEpoch(),
          lastCaptionMs: -1,
        };
        entries.set(object.id, entry);
      } else if (object.kind === "caption") {
        // A style or word edit while paused keeps the same time, so the picture is asked for again here.
        const look = captionLookOf(object);
        if (entry.appearanceKey !== key || !sameLook(entry.captionLook, look)) {
          entry.appearanceKey = key;
          entry.captionLook = look;
          entry.lastCaptionMs = -1;
        }
      } else if (object.kind !== "video" && entry.appearanceKey !== key) {
        entry.appearanceKey = key;
        paintOffscreenObject(entry.canvas, object, 0, Math.max(1, scale));
        syncSource(entry);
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
        const entry = entries.get(object.id);
        if (!entry) continue;
        if (object.kind === "caption") {
          // Drawn again at the new size on the next render, whatever the time.
          entry.lastCaptionMs = -1;
        } else if (object.kind !== "video") {
          paintOffscreenObject(entry.canvas, object, 0, Math.max(1, scale));
          syncSource(entry);
        }
      }
    },
    render: (time, playing, editingId, override, videoChanged) => {
      if (disposed) return;
      // Captions behind a subject leave a gap where it stands; one whose gap moved is drawn again.
      const gapped = prepareCaptionGaps(
        currentObjects,
        time,
        currentDuration,
        !currentTimed,
      );
      for (const object of currentObjects) {
        const entry = entries.get(object.id);
        if (!entry) continue;
        if (gapped.has(object.id)) entry.lastCaptionMs = -1;
        const visible =
          object.id !== editingId &&
          (!currentTimed || isVisibleAt(object, time, currentDuration));
        entry.sprite.visible = visible;
        if (!visible) continue;

        if (object.kind === "video") {
          // The playing `<video>` element itself once there is one: its frame goes to the GPU with no copy first.
          const shown = displaySource(object.id);
          if (shown !== entry.resource) {
            entry.resource = shown;
            syncSource(entry);
          } else if (videoChanged) syncSource(entry);
        } else if (object.kind === "caption") {
          const asked = Math.round(clipMediaAt(object, time) * 1000);
          const { stepMs } = captionPreview;
          // Same step and media clock as the caption picture itself: between steps nothing is copied or uploaded again.
          const timeMs =
            stepMs > 0 ? Math.floor(asked / stepMs) * stepMs : asked;
          // A font that became drawable since the picture was made: it is drawn again, at the same time.
          if (entry.fonts !== drawEpoch()) {
            entry.fonts = drawEpoch();
            entry.lastCaptionMs = -1;
          }
          if (entry.lastCaptionMs !== timeMs) {
            entry.lastCaptionMs = timeMs;
            // Upload straight from the cached offscreen caption canvas with no intermediate copy.
            entry.resource = captionImageAt(object, time);
            syncSource(entry);
          }
        }

        // A picture or a font that arrived after the still picture of an object was made.
        if (
          object.kind !== "video" &&
          object.kind !== "caption" &&
          entry.fonts !== drawEpoch()
        ) {
          entry.fonts = drawEpoch();
          paintOffscreenObject(entry.canvas, object, 0, Math.max(1, scale));
          syncSource(entry);
        }

        const effective =
          override && override.id === object.id
            ? { ...object, ...override }
            : object;
        const pose = playing
          ? shownPoseAt(effective, currentObjects, time)
          : null;
        const dx = pose?.dx ?? 0;
        const dy = pose?.dy ?? 0;
        // Animations rest while paused; the closer framing after a cut does not, so what is shown is what is exported.
        const poseScale = pose?.scale ?? punchScaleAt(effective, time);
        const poseOpacity = pose?.opacity ?? 1;

        entry.sprite.position.set(effective.x + dx, effective.y + dy);
        entry.sprite.rotation = (effective.rotation * Math.PI) / 180;
        entry.sprite.width = effective.width * poseScale;
        entry.sprite.height = effective.height * poseScale;
        entry.sprite.alpha = effective.opacity * poseOpacity;
      }
      cutouts.update(
        currentObjects,
        (id) => entries.get(id)?.sprite,
        (id) => displayCanvas(id),
        Math.max(1, scale),
        videoChanged,
      );
      app.renderer.render(app.stage);
    },
    dispose: () => {
      if (disposed) return;
      disposed = true;
      cutouts.dispose();
      for (const entry of entries.values()) disposeEntry(entry);
      entries.clear();
      bgGradient?.destroy();
      bgGradient = null;
      bgGraphics.destroy();
      app.destroy(false, { children: true });
    },
  };
}
