import type { Painter } from "./base";

interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A gradient across `box`, from its top left to its bottom right. */
export const across = (
  painter: Painter,
  { x, y, width, height }: Box,
  from: string,
  to: string,
): CanvasGradient => {
  const gradient = painter.createLinearGradient(x, y, x + width, y + height);
  gradient.addColorStop(0, from);
  gradient.addColorStop(1, to);
  return gradient;
};

/** How far the glass smears, in the object's own units. */
const BLUR = 70;
/** How much of the tint stays on the glass. */
const TINT = 0.38;

let small: OffscreenCanvas | null = null;
let smaller: OffscreenCanvas | null = null;

const sized = (
  canvas: OffscreenCanvas | null,
  width: number,
  height: number,
) => {
  const next = canvas ?? new OffscreenCanvas(width, height);
  // Setting the size also clears it.
  next.width = width;
  next.height = height;
  return next;
};

/** The box of `box` in the target's own pixels, cut to the target; turned objects get the box round them. */
const deviceBox = (painter: Painter, box: Box): Box | null => {
  const m = painter.getTransform();
  const corners = [
    [box.x, box.y],
    [box.x + box.width, box.y],
    [box.x, box.y + box.height],
    [box.x + box.width, box.y + box.height],
  ].map(([x, y]) => [m.a * x! + m.c * y! + m.e, m.b * x! + m.d * y! + m.f]);
  const xs = corners.map(([x]) => x!);
  const ys = corners.map(([, y]) => y!);
  const left = Math.max(0, Math.floor(Math.min(...xs)));
  const top = Math.max(0, Math.floor(Math.min(...ys)));
  const width =
    Math.min(painter.canvas.width, Math.ceil(Math.max(...xs))) - left;
  const height =
    Math.min(painter.canvas.height, Math.ceil(Math.max(...ys))) - top;
  return width > 0 && height > 0 ? { x: left, y: top, width, height } : null;
};

/**
 * Frosted glass in the shape `path` draws: what is already painted there, blurred, under a thin tint. The blur is
 * a shrink and a stretch, which every phone can do in a worker, unlike a canvas filter.
 */
export const paintGlass = (
  painter: Painter,
  path: () => void,
  box: Box,
  tint: string,
) => {
  const area = deviceBox(painter, box);
  painter.save();
  path();
  painter.clip();
  if (area) {
    const m = painter.getTransform();
    const shrink = Math.max(2, (BLUR * Math.hypot(m.a, m.b)) / 2);
    const w = Math.max(2, Math.round(area.width / shrink));
    const h = Math.max(2, Math.round(area.height / shrink));
    small = sized(small, w * 2, h * 2);
    smaller = sized(smaller, w, h);
    const first = small.getContext("2d")!;
    const second = smaller.getContext("2d")!;
    first.imageSmoothingQuality = "high";
    second.imageSmoothingQuality = "high";
    const { x, y, width, height } = area;
    first.drawImage(painter.canvas, x, y, width, height, 0, 0, w * 2, h * 2);
    second.drawImage(small, 0, 0, w, h);
    first.drawImage(smaller, 0, 0, w * 2, h * 2);
    painter.setTransform(1, 0, 0, 1, 0, 0);
    painter.imageSmoothingQuality = "high";
    painter.drawImage(small, x, y, width, height);
    painter.setTransform(m);
  }
  painter.globalAlpha *= TINT;
  painter.fillStyle = tint;
  painter.fillRect(box.x, box.y, box.width, box.height);
  painter.restore();
};
