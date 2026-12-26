/** Frames per second of an exported video. */
const EXPORT_FPS = 30;
/**
 * The longest side of an exported video, in pixels: the design is drawn smaller to fit, never larger, unless more
 * than this is asked for (4K), where text and drawings are made at that size.
 */
const EXPORT_MAX_SIDE = 1920;

interface ExportPlan {
  width: number;
  height: number;
  /** How much the design is scaled down to get to `width` by `height`. */
  scale: number;
  frames: number;
  fps: number;
}

const even = (value: number) => Math.max(2, 2 * Math.floor(value / 2));

/**
 * What an export of a design of `width` by `height` that runs `duration` seconds is made of. Video codecs ask for
 * even sizes, so the size is rounded down to them.
 */
export const planExport = (
  design: { width: number; height: number; duration: number },
  fps = EXPORT_FPS,
  maxSide = EXPORT_MAX_SIDE,
): ExportPlan => {
  const fit = maxSide / Math.max(design.width, design.height);
  const scale = maxSide > EXPORT_MAX_SIDE ? fit : Math.min(1, fit);
  const width = even(design.width * scale);
  const height = even(design.height * scale);
  return {
    width,
    height,
    // The scale that was really applied, after the rounding, so the design fills the frame.
    scale: Math.min(width / design.width, height / design.height),
    frames: Math.max(1, Math.round(design.duration * fps)),
    fps,
  };
};

/** The moment frame `index` shows. The last frame is just before the end, where the clips that run to it still are. */
export const frameTime = (index: number, plan: ExportPlan): number =>
  index / plan.fps;
