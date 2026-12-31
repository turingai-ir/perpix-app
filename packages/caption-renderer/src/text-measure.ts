/** How wide a line of text is when drawn with a font; whoever can draw text can answer. */
export type MeasureText = (
  text: string,
  font: string,
  direction: "ltr" | "rtl" | "inherit",
) => number;

let context:
  | CanvasRenderingContext2D
  | OffscreenCanvasRenderingContext2D
  | null = null;

const MAX_CACHE = 4096;
const widthCache = new Map<string, number>();

/** Clears measured glyph widths after fonts finish loading or change. */
export const clearMeasureCache = () => {
  widthCache.clear();
};

/** Measures with a canvas of the page, or of a worker. */
export const canvasTextMeasure: MeasureText = (text, font, direction) => {
  if (!text) return 0;
  const key = `${direction}\0${font}\0${text}`;
  const cached = widthCache.get(key);
  if (cached !== undefined) return cached;
  if (!context) {
    const canvas =
      typeof document === "undefined"
        ? new OffscreenCanvas(1, 1)
        : document.createElement("canvas");
    context = canvas.getContext("2d") as
      | CanvasRenderingContext2D
      | OffscreenCanvasRenderingContext2D
      | null;
  }
  if (!context) return 0;
  context.font = font;
  context.direction = direction;
  const width = context.measureText(text).width;
  if (widthCache.size >= MAX_CACHE) widthCache.clear();
  widthCache.set(key, width);
  return width;
};
