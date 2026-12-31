export const COLUMNS = 128;
const ROWS = 12;

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

let sampler: HTMLCanvasElement | OffscreenCanvas | null = null;
let kept: {
  matte: CanvasImageSource;
  key: string;
  columns: Float32Array;
} | null = null;

const sampleContext = (): Ctx | null => {
  sampler ??=
    typeof document === "undefined"
      ? new OffscreenCanvas(COLUMNS, ROWS)
      : Object.assign(document.createElement("canvas"), {
          width: COLUMNS,
          height: ROWS,
        });
  return sampler.getContext("2d", { willReadFrequently: true }) as Ctx | null;
};

/**
 * How much of each column of the matte, across its whole width, is subject within the rows `top` to `bottom`
 * (fractions of its height): the tallest of its rows, from 0 to 1. The matte is a small picture whose alpha is the
 * mask, so this reads a few thousand pixels. Empty when the matte cannot be read.
 */
export function matteColumns(
  matte: CanvasImageSource,
  top: number,
  bottom: number,
): ArrayLike<number> {
  const size = matte as unknown as { width: number; height: number };
  const y0 = Math.min(1, Math.max(0, top));
  const y1 = Math.min(1, Math.max(0, bottom));
  const ctx = sampleContext();
  if (!ctx || !size.width || !size.height || y1 <= y0) return [];
  const key = `${y0.toFixed(3)}|${y1.toFixed(3)}`;
  if (kept && kept.matte === matte && kept.key === key) return kept.columns;
  ctx.clearRect(0, 0, COLUMNS, ROWS);
  ctx.drawImage(
    matte,
    0,
    y0 * size.height,
    size.width,
    Math.max(1, (y1 - y0) * size.height),
    0,
    0,
    COLUMNS,
    ROWS,
  );
  const { data } = ctx.getImageData(0, 0, COLUMNS, ROWS);
  const columns = new Float32Array(COLUMNS);
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLUMNS; col++) {
      const alpha = (data[(row * COLUMNS + col) * 4 + 3] ?? 0) / 255;
      if (alpha > (columns[col] ?? 0)) columns[col] = alpha;
    }
  }
  kept = { matte, key, columns };
  return columns;
}
