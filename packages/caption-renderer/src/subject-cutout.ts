type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

/** A mask is one byte per pixel: 0 is background, 255 is the subject. */
export interface SubjectMask {
  data: Uint8Array | Uint8ClampedArray;
  width: number;
  height: number;
}

/** How much of the picture the subject covers, from 0 to 1. */
export const maskCoverage = (mask: SubjectMask): number => {
  if (mask.data.length === 0) return 0;
  let covered = 0;
  for (const value of mask.data) covered += value / 255;
  return covered / mask.data.length;
};

/**
 * A mask worth drawing. Some GPU back ends return an empty mask without an
 * error, and a mask that covers everything hides the text entirely; either
 * means the analysis failed, so the caller falls back to drawing without it.
 */
export const isUsableMask = (
  mask: SubjectMask,
  limits = { min: 0.005, max: 0.97 },
): boolean => {
  if (mask.width <= 0 || mask.height <= 0) return false;
  if (mask.data.length !== mask.width * mask.height) return false;
  const coverage = maskCoverage(mask);
  return coverage >= limits.min && coverage <= limits.max;
};

const makeCanvas = (width: number, height: number) =>
  typeof OffscreenCanvas !== "undefined"
    ? new OffscreenCanvas(width, height)
    : Object.assign(document.createElement("canvas"), { width, height });

/** The mask as an alpha picture, so it can cut another picture out. */
export const maskToImage = (mask: SubjectMask): CanvasImageSource => {
  const canvas = makeCanvas(mask.width, mask.height);
  const ctx = canvas.getContext("2d") as Ctx;
  const image = ctx.createImageData(mask.width, mask.height);
  for (let i = 0; i < mask.data.length; i++)
    image.data[i * 4 + 3] = mask.data[i];
  ctx.putImageData(image, 0, 0);
  return canvas as CanvasImageSource;
};

let scratch: OffscreenCanvas | HTMLCanvasElement | null = null;

/**
 * `frame` cut to the subject: the picture is `width` by `height` and is
 * transparent wherever the mask says background. The mask is smaller than the
 * frame and is stretched with smoothing, which also softens its edge. The
 * returned canvas is reused by the next call, so draw it before asking again.
 */
export const subjectLayer = (
  frame: CanvasImageSource,
  mask: CanvasImageSource,
  width: number,
  height: number,
  /** Shapes, as corner points in the picture's own pixels, the subject is taken out of: what is there stays in front of it. */
  holes: readonly (readonly [number, number][])[] = [],
): CanvasImageSource => {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  if (!scratch || scratch.width !== w || scratch.height !== h) {
    scratch = makeCanvas(w, h);
  }
  const ctx = scratch.getContext("2d") as Ctx;
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(frame, 0, 0, w, h);
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(mask, 0, 0, w, h);
  if (holes.length > 0) {
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "#000";
    for (const corners of holes) {
      ctx.beginPath();
      corners.forEach(([x, y], i) =>
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y),
      );
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.globalCompositeOperation = "source-over";
  return scratch as CanvasImageSource;
};

/** Draws the subject of `frame` on `ctx` over the rectangle `x, y, width, height`. */
export const drawSubject = (
  ctx: Ctx,
  frame: CanvasImageSource,
  mask: CanvasImageSource,
  x: number,
  y: number,
  width: number,
  height: number,
) => {
  ctx.drawImage(subjectLayer(frame, mask, width, height), x, y, width, height);
};
