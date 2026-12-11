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

/** Measures with a canvas of the page, or of a worker. */
export const canvasTextMeasure: MeasureText = (text, font, direction) => {
  if (!text) return 0;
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
  return context.measureText(text).width;
};
