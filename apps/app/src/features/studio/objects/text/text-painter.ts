import type { ObjectPainter } from "../base";
import { loadTextFont } from "./text-font";
import {
  LINE_HEIGHT,
  fontOf,
  isRtl,
  lineWidth,
  sideInset,
  wrapLines,
} from "./text-layout";
import type { TextObject } from "./text-model";

/** How far a highlight reaches past the text, as a share of the font size. */
const HIGHLIGHT_PAD = 0.25;
const MAX_LINE_CACHE = 64;
const lineCache = new Map<string, string[]>();

const cachedWrapLines = (
  text: string,
  width: number,
  font: string,
  measure: (line: string) => number,
): string[] => {
  const key = `${text}\0${width}\0${font}`;
  const hit = lineCache.get(key);
  if (hit) return hit;
  const lines = wrapLines(text, width, measure);
  if (lineCache.size >= MAX_LINE_CACHE) lineCache.clear();
  lineCache.set(key, lines);
  return lines;
};

/** Where a line is anchored in the box and which way it runs from there, for the text's direction. */
const anchorOf = (
  align: TextObject["align"],
  rtl: boolean,
  width: number,
  inset: number,
): { x: number; textAlign: CanvasTextAlign } => {
  if (align === "center") return { x: width / 2, textAlign: "center" };
  // The start of a right-to-left text is on the right.
  const right = (align === "end") !== rtl;
  return right
    ? { x: width - inset, textAlign: "right" }
    : { x: inset, textAlign: "left" };
};

export const textPainter: ObjectPainter<TextObject> = {
  kind: "text",
  load: loadTextFont,
  paint: (painter, object) => {
    const rtl = isRtl(object.text);
    if (object.highlight) {
      const pad = object.fontSize * HIGHLIGHT_PAD;
      painter.fillStyle = object.highlight;
      painter.beginPath();
      painter.roundRect(
        -pad,
        -pad / 2,
        object.width + pad * 2,
        object.height + pad,
        pad,
      );
      painter.fill();
    }
    const font = fontOf(object.fontSize, object.weight, object.fontFamily);
    painter.save();
    painter.font = font;
    painter.fillStyle = object.color;
    painter.direction = rtl ? "rtl" : "ltr";
    const { x, textAlign } = anchorOf(
      object.align,
      rtl,
      object.width,
      sideInset(object.fontSize),
    );
    painter.textAlign = textAlign;
    painter.textBaseline = "middle";
    const lines = cachedWrapLines(
      object.text,
      lineWidth(object.width, object.fontSize),
      font,
      (line) => painter.measureText(line).width,
    );
    if (object.shadow) {
      painter.shadowColor = "rgba(0, 0, 0, 0.55)";
      painter.shadowBlur = Math.max(4, object.fontSize * 0.16);
      painter.shadowOffsetX = 0;
      painter.shadowOffsetY = Math.max(2, object.fontSize * 0.06);
    }
    const strokeWidth = object.strokeWidth ?? 0;
    if (strokeWidth > 0) {
      painter.strokeStyle = object.strokeColor ?? "#000000";
      painter.lineWidth = strokeWidth * 2;
      painter.lineJoin = "round";
      painter.miterLimit = 2;
    }
    const step = object.fontSize * LINE_HEIGHT;
    lines.forEach((line, index) => {
      const y = step * (index + 0.5);
      if (strokeWidth > 0) painter.strokeText(line, x, y);
      painter.fillText(line, x, y);
    });
    painter.restore();
  },
};
