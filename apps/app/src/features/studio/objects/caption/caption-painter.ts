import {
  offscreenCaptions,
  type CaptionWordHit,
} from "@perpix/caption-renderer/offscreen";

import type { ObjectPainter } from "../base";
import { loadTextFont } from "../text/text-font";
import type { CaptionObject } from "./caption-model";

interface Drawing {
  template: CaptionObject["template"];
  width: number;
  height: number;
  captions: ReturnType<typeof offscreenCaptions>;
  /** The picture of the last moment asked for: scene and hit draws, and a redraw for another object, ask again. */
  last: { timeMs: number; image: CanvasImageSource } | null;
}

/**
 * One drawing per list of words, kept while its template and size stay as they are: laying out is the costly
 * part. It is keyed by the words, which a move of the object leaves alone, and which are freed with the object.
 */
const drawings = new WeakMap<CaptionObject["words"], Drawing>();

const drawingOf = (object: CaptionObject): Drawing => {
  const { words, template, width, height } = object;
  const kept = drawings.get(words);
  if (
    kept &&
    kept.template === template &&
    kept.width === width &&
    kept.height === height
  ) {
    return kept;
  }
  kept?.captions.destroy();
  const drawing: Drawing = {
    template,
    width,
    height,
    captions: offscreenCaptions(template, words, width, height),
    last: null,
  };
  drawings.set(words, drawing);
  return drawing;
};

const imageAt = (drawing: Drawing, timeMs: number): CanvasImageSource => {
  if (drawing.last?.timeMs !== timeMs) {
    drawing.last = { timeMs, image: drawing.captions.render(timeMs) };
  }
  return drawing.last.image;
};

export const captionWordAt = (
  object: CaptionObject,
  time: number,
  canvasX: number,
  canvasY: number,
  renderIfNeeded = true,
): CaptionWordHit | null => {
  const localX = canvasX - (object.x - object.width / 2);
  const localY = canvasY - (object.y - object.height / 2);
  if (
    localX < 0 ||
    localY < 0 ||
    localX > object.width ||
    localY > object.height
  ) {
    return null;
  }
  const drawing = drawingOf(object);
  const timeMs = (object.offset + Math.max(0, time - object.start)) * 1000;
  if (renderIfNeeded) {
    imageAt(drawing, timeMs);
  } else if (!drawing.last) {
    return null;
  }
  const hit = drawing.captions.wordAt(timeMs, localX, localY);
  if (!hit) return null;
  const offsetX = object.x - object.width / 2;
  const offsetY = object.y - object.height / 2;
  return {
    ...hit,
    box: {
      x: hit.box.x + offsetX,
      y: hit.box.y + offsetY,
      width: hit.box.width,
      height: hit.box.height,
    },
  };
};

export const captionPainter: ObjectPainter<CaptionObject> = {
  kind: "caption",
  live: true,
  load: loadTextFont,
  paint: (painter, object, time) => {
    const timeMs = (object.offset + Math.max(0, time - object.start)) * 1000;
    painter.drawImage(
      imageAt(drawingOf(object), timeMs),
      0,
      0,
      object.width,
      object.height,
    );
  },
};
