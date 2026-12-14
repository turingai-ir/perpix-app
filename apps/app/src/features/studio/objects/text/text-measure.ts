import { fontOf, type MeasureText } from "./text-layout";

let context: OffscreenCanvasRenderingContext2D | null = null;

// OffscreenCanvas is on every supported browser, on the page and in a worker. Only unit tests in Node lack it.
const scratch = () => {
  if (typeof OffscreenCanvas === "undefined") return null;
  context ??= new OffscreenCanvas(1, 1).getContext("2d");
  return context;
};

/** Measures text with the canvas, in the font the painter draws with, so the box and the drawing agree. */
export const measureIn =
  (fontSize: number, weight?: number, fontFamily?: string): MeasureText =>
  (text) => {
    const ctx = scratch();
    if (!ctx) return text.length * fontSize * 0.5;
    ctx.font = fontOf(fontSize, weight, fontFamily);
    return ctx.measureText(text).width;
  };
