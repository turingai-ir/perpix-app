import type { ObjectPainter } from "../base";
import { loadTextFont } from "./text-font";
import { LINE_HEIGHT, fontOf, isRtl, wrapLines } from "./text-layout";
import type { TextObject } from "./text-model";

export const textPainter: ObjectPainter<TextObject> = {
  kind: "text",
  load: loadTextFont,
  paint: (painter, object) => {
    const rtl = isRtl(object.text);
    painter.font = fontOf(object.fontSize);
    painter.fillStyle = object.color;
    painter.direction = rtl ? "rtl" : "ltr";
    painter.textAlign = rtl ? "right" : "left";
    painter.textBaseline = "middle";
    const lines = wrapLines(
      object.text,
      object.width,
      (line) => painter.measureText(line).width,
    );
    const step = object.fontSize * LINE_HEIGHT;
    const x = rtl ? object.width : 0;
    lines.forEach((line, index) => {
      painter.fillText(line, x, step * (index + 0.5));
    });
  },
};
