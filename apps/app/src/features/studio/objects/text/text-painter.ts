import type { ObjectPainter, Painter } from "../base";
import { across, paintGlass } from "../paint-look";
import { sideOf, type Side } from "./align";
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

/** Where a line is anchored in the box for the side its lines stand on. */
const anchorOf = (side: Side, width: number, inset: number): number => {
  if (side === "center") return width / 2;
  return side === "right" ? width - inset : inset;
};

/** One colour behind the whole text: solid, a gradient, glass or a sticker's. A marker follows the lines. */
const paintBehind = (painter: Painter, object: TextObject) => {
  const { highlight, fx } = object;
  if (!highlight || fx?.marker) return;
  const pad = object.fontSize * HIGHLIGHT_PAD;
  const box = {
    x: -pad,
    y: -pad / 2,
    width: object.width + pad * 2,
    height: object.height + pad,
  };
  const path = () => {
    painter.beginPath();
    painter.roundRect(box.x, box.y, box.width, box.height, pad);
  };
  if (fx?.glass) {
    paintGlass(painter, path, box, highlight);
    return;
  }
  painter.save();
  if (fx?.sticker) {
    // Lifted off the video, as a sticker is.
    const { a, b } = painter.getTransform();
    painter.shadowColor = "rgba(0, 0, 0, 0.4)";
    painter.shadowBlur = pad * 0.8 * Math.hypot(a, b);
    painter.shadowOffsetY = pad * 0.3 * Math.hypot(a, b);
  }
  painter.fillStyle = fx?.fill2
    ? across(painter, box, highlight, fx.fill2)
    : highlight;
  path();
  painter.fill();
  if (fx?.sticker) {
    painter.shadowColor = "transparent";
    painter.strokeStyle = "#ffffff";
    painter.lineWidth = pad * 0.6;
    painter.stroke();
  }
  painter.restore();
};

export const textPainter: ObjectPainter<TextObject> = {
  kind: "text",
  load: loadTextFont,
  paint: (painter, object) => {
    const rtl = isRtl(object.text);
    paintBehind(painter, object);
    const font = fontOf(object.fontSize, object.weight, object.fontFamily);
    painter.save();
    painter.font = font;
    painter.fillStyle = object.color;
    painter.direction = rtl ? "rtl" : "ltr";
    const side = sideOf(object, rtl);
    const x = anchorOf(side, object.width, sideInset(object.fontSize));
    painter.textAlign = side;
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
    const { fx } = object;
    const step = object.fontSize * LINE_HEIGHT;
    if (fx?.marker && object.highlight) {
      painter.save();
      painter.shadowColor = "transparent";
      painter.fillStyle = object.highlight;
      const pad = object.fontSize * HIGHLIGHT_PAD;
      lines.forEach((line, index) => {
        const wide = painter.measureText(line).width;
        let left = x;
        if (side === "center") left = x - wide / 2;
        if (side === "right") left = x - wide;
        const top = step * index + step * 0.08;
        painter.fillRect(left - pad, top, wide + pad * 2, step * 0.84);
      });
      painter.restore();
    }
    if (fx?.ink2) {
      const box = { x: 0, y: 0, width: object.width, height: object.height };
      painter.fillStyle = across(painter, box, object.color, fx.ink2);
    }
    if (fx?.glow) {
      const { a, b } = painter.getTransform();
      painter.shadowColor = fx.glow;
      painter.shadowBlur = object.fontSize * 0.4 * Math.hypot(a, b);
    }
    lines.forEach((line, index) => {
      const y = step * (index + 0.5);
      if (strokeWidth > 0) painter.strokeText(line, x, y);
      painter.fillText(line, x, y);
      // Twice, so the light is strong enough to see.
      if (fx?.glow) painter.fillText(line, x, y);
    });
    painter.restore();
  },
};
