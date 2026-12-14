import { deviceTier } from "../services/engine-capability";
import { LOW_TIER_SIDE } from "../model/engine-tier";

/**
 * Phones draw at three device pixels to a CSS pixel; the canvas looks the same at two and costs less than half
 * as much to paint.
 */
const MAX_PIXEL_RATIO = 2;
/** A weak phone draws the canvas at one and a half, which is a little over half the pixels of two. */
const LOW_TIER_PIXEL_RATIO = 1.5;
/** A weak phone draws captions at three quarters of their shown size at most; that is 44% fewer pixels. */
const LOW_TIER_CAPTION_RATIO = 0.75;
/** Breathing room kept around the canvas inside its area, in screen pixels. */
const MARGIN = 16;

interface Input {
  area: { width: number; height: number };
  width: number;
  height: number;
}

/** How the design is drawn smaller to fit its area, and at what resolution. */
export function useCanvasFit({ area, width, height }: Input) {
  const lowTier = deviceTier().maxSide <= LOW_TIER_SIDE;
  const maxRatio = lowTier ? LOW_TIER_PIXEL_RATIO : MAX_PIXEL_RATIO;
  // The same while playing: a change at play would resize the surface and redraw every text and caption at the
  // very moment picture and sound have to start together.
  const pixelRatio = Math.min(window.devicePixelRatio, maxRatio);
  const scale = Math.min(
    Math.max(area.width - MARGIN * 2, 0) / width,
    Math.max(area.height - MARGIN * 2, 0) / height,
  );

  const paper = { width: width * scale, height: height * scale };

  // Captions are drawn at about their shown size, in quarter steps so a small resize does not redraw them.
  const previewPixelRatio = Math.min(
    lowTier ? LOW_TIER_CAPTION_RATIO : 1,
    Math.max(0.25, Math.ceil(scale * pixelRatio * 4) / 4),
  );

  return {
    scale,
    paper,
    pixelRatio,
    previewPixelRatio,
  };
}
