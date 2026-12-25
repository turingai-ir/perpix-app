import type { DesignDocument } from "../model/document";
import { hasAnimation } from "../model/animation/pose";
import {
  clipToPaper,
  paintDocument,
  paintObjects,
} from "../model/paint-document";
import { isVisibleAt } from "../model/timeline";
import type { Painter } from "../objects/base";
import { paintOf } from "../objects/painters";
import { drawEpoch } from "../objects/draw-epoch";
import type { DesignObject } from "../objects/registry";

interface DocumentPainter {
  /** Paints the design at `time` on a painter already scaled by `options.scale`, as `paintDocument` would. */
  paint: (painter: Painter, time: number) => void;
  dispose: () => void;
}

interface Size {
  width: number;
  height: number;
}

interface Layer {
  key: string;
  canvas: OffscreenCanvas;
}

/**
 * Fewer still objects than this are cheaper to paint than to copy: a 4K layer costs about as much to copy as a
 * dozen objects do to paint (render-benchmark: 4K, 10 objects, p95 7.5ms painted against 9.3ms layered; 50
 * objects, 12.2ms against 9.5ms).
 */
const MIN_STILL = 16;
const SLOTS = 2;

/** The objects on at `time`, and how many of them at the bottom do not move. */
function split(document: DesignDocument, time: number, allVisible: boolean) {
  const on = allVisible
    ? document.objects
    : document.objects.filter((object) =>
        isVisibleAt(object, time, document.duration),
      );
  // A video changes every frame, as a moving object does.
  const moving = on.findIndex(
    (object) => hasAnimation(object) || paintOf(object).live === true,
  );
  const still = moving === -1 ? on.length : moving;
  return { still: on.slice(0, still), rest: on.slice(still) };
}

const keyOf = (objects: readonly DesignObject[]) =>
  objects.map((object) => object.id).join("|");

/**
 * Paints a design frame after frame, keeping the paper and the still objects at the bottom as one picture: while
 * they stay the same (until a clip starts or ends), a frame copies that picture and paints only what is above
 * it. The result is the same, pixel for pixel, as `paintDocument`.
 */
export function createDocumentPainter(
  document: DesignDocument,
  size: Size,
  options: {
    scale: number;
    /** How many still objects make a layer worth it; a test sets it low. */
    minStill?: number;
    allVisible?: boolean;
    onLayer?: () => void;
  },
): DocumentPainter {
  // The two most recent layers: the one in use and the one before it, for a seek back.
  let layers: Layer[] = [];

  const build = (key: string, still: readonly DesignObject[], time: number) => {
    // Up to the next whole pixel, so a frame whose size was rounded to even keeps no pixel of the frame before.
    const canvas = new OffscreenCanvas(
      Math.ceil(size.width * options.scale),
      Math.ceil(size.height * options.scale),
    );
    // Opaque like the export's canvas: text is smoothed differently on a canvas that can be see-through.
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) return null;
    context.setTransform(options.scale, 0, 0, options.scale, 0, 0);
    paintDocument(context, { ...document, objects: [...still] }, size, time);
    options.onLayer?.();
    const layer = { key, canvas };
    const dropped = [layer, ...layers].slice(SLOTS);
    for (const old of dropped) old.canvas.width = 0;
    layers = [layer, ...layers].slice(0, SLOTS);
    return layer;
  };

  const layerFor = (still: readonly DesignObject[], time: number) => {
    // A font or picture that arrived makes a layer drawn without it stale.
    const key = `${drawEpoch()}:${keyOf(still)}`;
    return layers.find((layer) => layer.key === key) ?? build(key, still, time);
  };

  return {
    paint: (painter, time) => {
      const allVisible = options.allVisible ?? false;
      const { still, rest } = split(document, time, allVisible);
      const layer =
        still.length >= (options.minStill ?? MIN_STILL)
          ? layerFor(still, time)
          : null;
      if (!layer) {
        paintDocument(painter, document, size, time, undefined, allVisible);
        return;
      }
      painter.save();
      painter.setTransform(1, 0, 0, 1, 0, 0);
      painter.drawImage(layer.canvas, 0, 0);
      painter.restore();
      painter.save();
      clipToPaper(painter, size);
      paintObjects(painter, rest, time, document.duration);
      painter.restore();
    },
    dispose: () => {
      for (const layer of layers) layer.canvas.width = 0;
      layers = [];
    },
  };
}
