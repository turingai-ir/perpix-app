import type { ImageSource, Sprite, Texture } from "pixi.js";
import { subjectLayer } from "@perpix/caption-renderer";

import type { DesignObject } from "../objects/registry";
import { videoMatte } from "../objects/video/video-mattes";
import { behindHoles, holesKey } from "../model/behind-holes";

interface PixiParts {
  Sprite: typeof Sprite;
  Texture: typeof Texture;
  ImageSource: typeof ImageSource;
}

interface Layer {
  /** The shapes the layer was last drawn with: the words in front of the subject change with the caption's page. */
  holes: string;
  sprite: Sprite;
  source: ImageSource;
  canvas: HTMLCanvasElement;
}

/** What the cutout needs to know about a sprite that is already placed: the video's and the object's. */
type SpriteOf = (id: string) => Sprite | undefined;

/**
 * The people of a video laid back over an object that stands behind them: one sprite for each such object,
 * just above the object's own sprite and placed exactly like the video's. It owns nothing but those sprites.
 */
export function createCutouts(
  parts: PixiParts,
  stage: { addChildAt: (child: Sprite, index: number) => unknown },
  indexOf: (sprite: Sprite) => number,
) {
  const layers = new Map<string, Layer>();

  const layerFor = (id: string): Layer => {
    const known = layers.get(id);
    if (known) return known;
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const source = new parts.ImageSource({ resource: canvas });
    const sprite = new parts.Sprite(new parts.Texture({ source }));
    sprite.anchor.set(0.5);
    const layer = { holes: "", sprite, source, canvas };
    layers.set(id, layer);
    return layer;
  };

  const drop = (id: string) => {
    const layer = layers.get(id);
    if (!layer) return;
    layer.sprite.removeFromParent();
    layer.sprite.destroy(true);
    layers.delete(id);
  };

  return {
    /** Takes the sprites off the stage so the objects' own order can be set without them in between. */
    detach: () => {
      for (const layer of layers.values()) layer.sprite.removeFromParent();
    },
    /** Puts each cutout above its object, shows the ones that have a matte and copies the video's place. */
    update: (
      objects: readonly DesignObject[],
      spriteOf: SpriteOf,
      frameOf: (videoId: string) => HTMLCanvasElement | undefined,
      scale: number,
      picturesChanged: boolean,
      time: number,
    ) => {
      const wanted = new Set<string>();
      for (const object of objects) {
        if (!object.behind) continue;
        const owner = spriteOf(object.id);
        const video = spriteOf(object.behind.videoId);
        const frame = frameOf(object.behind.videoId);
        const matte = videoMatte(object.behind.videoId);
        const videoObject = objects.find(
          (o) => o.id === object.behind?.videoId,
        );
        if (!owner || !video || !frame || !videoObject) continue;
        wanted.add(object.id);
        const layer = layerFor(object.id);
        if (layer.sprite.parent !== owner.parent) {
          stage.addChildAt(layer.sprite, indexOf(owner) + 1);
        }
        const show = Boolean(matte) && owner.visible && video.visible;
        layer.sprite.visible = show;
        if (!show || !matte) continue;
        const holes = behindHoles(object, videoObject, time, matte);
        const shapes = holesKey(holes);
        if (
          picturesChanged ||
          layer.canvas.width <= 1 ||
          layer.holes !== shapes
        ) {
          layer.holes = shapes;
          const width = Math.max(1, Math.round(videoObject.width * scale));
          const height = Math.max(1, Math.round(videoObject.height * scale));
          layer.canvas.width = width;
          layer.canvas.height = height;
          const scaled = holes.map((corners) =>
            corners.map(
              ([x, y]): [number, number] => [x * scale, y * scale],
            ),
          );
          layer.canvas
            .getContext("2d")
            ?.drawImage(subjectLayer(frame, matte, width, height, scaled), 0, 0);
          layer.source.update();
        }
        layer.sprite.position.copyFrom(video.position);
        layer.sprite.rotation = video.rotation;
        layer.sprite.width = video.width;
        layer.sprite.height = video.height;
        layer.sprite.alpha = video.alpha;
      }
      for (const id of layers.keys()) if (!wanted.has(id)) drop(id);
    },
    dispose: () => {
      for (const id of layers.keys()) drop(id);
    },
  };
}
