import { fontOf, type MeasureText } from "./text-layout";

let context:
  | CanvasRenderingContext2D
  | OffscreenCanvasRenderingContext2D
  | null = null;

const scratch = () => {
  context ??=
    typeof OffscreenCanvas !== "undefined"
      ? new OffscreenCanvas(1, 1).getContext("2d")
      : typeof document !== "undefined"
        ? document.createElement("canvas").getContext("2d")
        : null;
  return context;
};

/** Measures text with the canvas, in the font the painter draws with, so the box and the drawing agree. */
export const measureIn =
  (fontSize: number): MeasureText =>
  (text) => {
    const ctx = scratch();
    if (!ctx) return text.length * fontSize * 0.5;
    ctx.font = fontOf(fontSize);
    return ctx.measureText(text).width;
  };
