import { useEffect, type RefObject } from "react";
import type Konva from "konva";

import { deviceTier } from "../services/engine-capability";
import { LOW_TIER_SIDE } from "../model/engine-tier";

/**
 * Phones draw at three device pixels to a CSS pixel; the canvas looks the same at two and costs less than half
 * as much to paint.
 */
const MAX_PIXEL_RATIO = 2;
/** A weak phone draws the canvas at one and a half, which is a little over half the pixels of two. */
const LOW_TIER_PIXEL_RATIO = 1.5;
/** Breathing room kept around the canvas inside its area, in screen pixels. */
const MARGIN = 16;
/**
 * How far the stage reaches beyond the working area on every side, in screen pixels, so that what hangs over the
 * paper has room to show. The screen's edge clips whatever goes further.
 */
export const OVERSCAN = 96;

interface Input {
  area: { width: number; height: number };
  width: number;
  height: number;
  stageRef: RefObject<Konva.Stage | null>;
  playing?: boolean;
}

/** How the design is drawn smaller to fit its area, and at what resolution. */
export function useCanvasFit({
  area,
  width,
  height,
  stageRef,
  playing = false,
}: Input) {
  const maxRatio =
    deviceTier().maxSide <= LOW_TIER_SIDE
      ? LOW_TIER_PIXEL_RATIO
      : MAX_PIXEL_RATIO;
  const pixelRatio = playing ? 1 : Math.min(window.devicePixelRatio, maxRatio);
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

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    for (const layer of stage.getLayers()) {
      layer.getCanvas().setPixelRatio(pixelRatio);
      layer.batchDraw();
    }
  }, [pixelRatio, scale, stageRef]);

  // Objects are kept as bitmaps while they move, at about the screen's own resolution. The resolution moves in
  // half steps, so a small change of the canvas's size (the timeline opening beside it) keeps the bitmaps and
  // does not make every object draw itself again.
  const cachePixelRatio = Math.min(
    maxRatio,
    Math.max(0.5, Math.ceil(scale * pixelRatio * 2) / 2),
  );

  // Captions are drawn at about their shown size, in quarter steps so a small resize does not redraw them.
  const previewPixelRatio = Math.min(
    1,
    Math.max(0.25, Math.ceil(scale * pixelRatio * 4) / 4),
  );

  return { scale, paper, offset, cachePixelRatio, previewPixelRatio };
}
