import type { ObjectPainter } from "../base";
import { loadTextFont } from "./text-font";
import { LINE_HEIGHT, fontOf, isRtl, wrapLines } from "./text-layout";
import type { TextObject } from "./text-model";

/** How far a highlight reaches past the text, as a share of the font size. */
const HIGHLIGHT_PAD = 0.25;

/** Where a line is anchored in the box and which way it runs from there, for the text's direction. */
const anchorOf = (
  align: TextObject["align"],
  rtl: boolean,
  width: number,
): { x: number; textAlign: CanvasTextAlign } => {
  if (align === "center") return { x: width / 2, textAlign: "center" };
  // The start of a right-to-left text is on the right.
  const right = (align === "end") !== rtl;
  return right ? { x: width, textAlign: "right" } : { x: 0, textAlign: "left" };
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
    painter.font = fontOf(object.fontSize, object.weight);
    painter.fillStyle = object.color;
    painter.direction = rtl ? "rtl" : "ltr";
    const { x, textAlign } = anchorOf(object.align, rtl, object.width);
    painter.textAlign = textAlign;
    painter.textBaseline = "middle";
    const lines = wrapLines(
      object.text,
      object.width,
      (line) => painter.measureText(line).width,
    );
    const step = object.fontSize * LINE_HEIGHT;
    lines.forEach((line, index) => {
      painter.fillText(line, x, step * (index + 0.5));
    });
  },
};
