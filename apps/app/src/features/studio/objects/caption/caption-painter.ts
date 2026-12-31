import {
  offscreenCaptions,
  type CaptionPageHit,
} from "@perpix/caption-renderer/offscreen";

import { clipMediaAt, clipTimeOf } from "../../model/skips";
import type { ObjectPainter } from "../base";
import { loadTextFont } from "../text/text-font";
import {
  PERF_WANTED,
  recordCaptionRender,
} from "../../services/playback-stats";
import type { CaptionObject } from "./caption-model";
import { fontEpoch } from "./font-registry";
import { captionPreview } from "./caption-preview";
import { shownCaption } from "./highlight/overlay";
import { captionGapOf } from "./caption-gap";

interface Drawing {
  template: CaptionObject["template"];
  width: number;
  height: number;
  pixelRatio: number;
  /** The fonts that were drawable when it was laid out: a font that came after makes the layout wrong. */
  fonts: number;
  captions: ReturnType<typeof offscreenCaptions>;
  /** The gap the layout is held to, as a string: another one is a new layout and a new picture. */
  gapKey: string;
  /** The picture of the last moment asked for: scene and hit draws, and a redraw for another object, ask again. */
  last: { timeMs: number; image: HTMLCanvasElement } | null;
}

/**
 * One drawing per list of words, kept while its template and size stay as they are: laying out is the costly
 * part. It is keyed by the words, which a move of the object leaves alone, and which are freed with the object.
 */
const drawings = new WeakMap<CaptionObject["words"], Drawing>();

const drawingOf = (object: CaptionObject): Drawing => {
  const drawing = drawingFor(object);
  const gap = captionGapOf(object.id);
  const gapKey = gap ? `${gap.x}|${gap.width}` : "";
  if (drawing.gapKey !== gapKey) {
    drawing.captions.setGap(gap);
    drawing.gapKey = gapKey;
    drawing.last = null;
  }
  return drawing;
};

const drawingFor = (object: CaptionObject): Drawing => {
  const { words, template } = shownCaption(object);
  const { width, height } = object;
  const kept = drawings.get(words);
  if (
    kept &&
    kept.template === template &&
    kept.width === width &&
    kept.height === height &&
    kept.fonts === fontEpoch()
  ) {
    return kept;
  }
  kept?.captions.destroy();
  const drawing: Drawing = {
    template,
    width,
    height,
    pixelRatio: captionPreview.pixelRatio,
    fonts: fontEpoch(),
    captions: offscreenCaptions(
      template,
      words,
      width,
      height,
      captionPreview.pixelRatio,
    ),
    gapKey: "",
    last: null,
  };
  drawings.set(words, drawing);
  return drawing;
};

const imageAt = (drawing: Drawing, asked: number): HTMLCanvasElement => {
  const { pixelRatio, stepMs, light } = captionPreview;
  drawing.captions.setLight(light);
  if (drawing.pixelRatio !== pixelRatio) {
    drawing.captions.setPixelRatio(pixelRatio);
    drawing.pixelRatio = pixelRatio;
    drawing.last = null;
  }
  // Every redraw of the layer (a new video frame, a caption tick) asks again with a slightly later time.
  const timeMs = stepMs > 0 ? Math.floor(asked / stepMs) * stepMs : asked;
  if (drawing.last?.timeMs !== timeMs) {
    const started = PERF_WANTED ? performance.now() : 0;
    drawing.last = { timeMs, image: drawing.captions.render(timeMs) };
    if (PERF_WANTED) recordCaptionRender(performance.now() - started);
  }
  return drawing.last.image;
};

/** Returns the cached offscreen canvas for `object` at `time`, letting PixiJS upload it directly without a copy. */
export const captionImageAt = (
  object: CaptionObject,
  time: number,
): HTMLCanvasElement => imageAt(drawingOf(object), clipMediaAt(object, time) * 1000);

export const captionActivePage = (
  object: CaptionObject,
  time: number,
): CaptionPageHit | null => {
  const drawing = drawingOf(object);
  const timeMs = clipMediaAt(object, time) * 1000;
  const hit = drawing.captions.activePage(timeMs);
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

/** Which caption page is shown at `time`, and the vertical band its block fills, in the object's own pixels; null when none. */
export const captionPageBand = (
  object: CaptionObject,
  time: number,
): {
  page: number;
  top: number;
  bottom: number;
  /** When the page starts and ends, in the design's time. */
  from: number;
  to: number;
} | null => {
  const drawing = drawingOf(object);
  const timeMs = clipMediaAt(object, time) * 1000;
  const box = drawing.captions.blockBox(timeMs);
  const range = drawing.captions.pageRangeAt(timeMs);
  if (!box || !range) return null;
  const toDesign = (ms: number) => clipTimeOf(object, ms / 1000);
  return {
    from: toDesign(range.startMs),
    to: toDesign(range.endMs),
    page: drawing.captions.pageIndexAt(timeMs),
    top: box.y,
    bottom: box.y + box.height,
  };
};

export const captionBlockBox = (
  object: CaptionObject,
  time: number,
): { x: number; y: number; width: number; height: number } | null => {
  const drawing = drawingOf(object);
  const timeMs = clipMediaAt(object, time) * 1000;
  const local = drawing.captions.blockBox(timeMs);
  if (!local) return null;
  const offsetX = object.x - object.width / 2;
  const offsetY = object.y - object.height / 2;
  return {
    x: local.x + offsetX,
    y: local.y + offsetY,
    width: local.width,
    height: local.height,
  };
};

export const captionPainter: ObjectPainter<CaptionObject> = {
  kind: "caption",
  live: true,
  load: loadTextFont,
  paint: (painter, object, time) => {
    const timeMs = clipMediaAt(object, time) * 1000;
    painter.drawImage(
      imageAt(drawingOf(object), timeMs),
      0,
      0,
      object.width,
      object.height,
    );
  },
};
