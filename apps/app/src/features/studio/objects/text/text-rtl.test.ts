import { describe, expect, it } from "vite-plus/test";

import { paintClip } from "../../components/clip-paint";
import { BASE_DEFAULTS } from "../base";
import { alignPatch, sideOf } from "./align";
import {
  createTextObject,
  textObjectSchema,
  type TextObject,
} from "./text-model";
import { textPainter } from "./text-painter";

const text: TextObject = {
  ...createTextObject(
    "Hello",
    { width: 1000, height: 1000 },
    { start: 0, duration: 5 },
  ),
  ...BASE_DEFAULTS,
  width: 800,
  fontSize: 100,
};

/** A canvas context that only keeps what a line was drawn with. */
const recorder = () => {
  const drawn: { x: number; textAlign: string; direction: string }[] = [];
  const context = {
    textAlign: "start",
    direction: "inherit",
    measureText: (line: string) => ({ width: line.length * 10 }),
    fillText(_line: string, x: number) {
      drawn.push({ x, textAlign: this.textAlign, direction: this.direction });
    },
    strokeText() {},
    save() {},
    restore() {},
    beginPath() {},
    roundRect() {},
    fill() {},
    rect() {},
    clip() {},
    moveTo() {},
    lineTo() {},
    arc() {},
    closePath() {},
    stroke() {},
    fillRect() {},
    drawImage() {},
  };
  return { drawn, context: context as never };
};

const paint = (patch: Partial<TextObject>) => {
  const { drawn, context } = recorder();
  textPainter.paint(context, { ...text, ...patch });
  return drawn[0]!;
};

describe("text alignment is the screen's", () => {
  it.each(["Hello", "سلام", "iPhone رو خریدم"])(
    "puts %s where the button says",
    (content) => {
      const rtl = content !== "Hello";
      for (const side of ["left", "center", "right"] as const) {
        const patch = alignPatch(side, rtl);
        expect(paint({ text: content, ...patch }).textAlign).toBe(side);
      }
    },
  );

  it("keeps older texts where they were", () => {
    const older = { ...text, align: "start" as const, alignSide: undefined };
    expect(sideOf(older, false)).toBe("left");
    expect(sideOf(older, true)).toBe("right");
    expect(sideOf({ align: "end" }, false)).toBe("right");
    expect(sideOf({ align: "end" }, true)).toBe("left");
    expect(sideOf({}, true)).toBe("right");
  });

  it("is still read by a build that does not know the side", () => {
    const olderBuild = textObjectSchema.omit({ alignSide: true });
    const saved = { ...text, text: "Hello", ...alignPatch("right", false) };
    const read = olderBuild.parse(saved);
    expect(read.align).toBe("end");
    expect(read).not.toHaveProperty("alignSide");
  });

  it("draws the whole text in the direction of most of its words", () => {
    expect(paint({ text: "iPhone جدید رسید" }).direction).toBe("rtl");
    expect(paint({ text: "the word سلام" }).direction).toBe("ltr");
  });
});

describe("a clip's label", () => {
  const label = (name: string) => {
    const { drawn, context } = recorder();
    paintClip(context, {
      width: 200,
      color: "#000",
      selected: false,
      handle: 12,
      label: name,
      fontFamily: "sans-serif",
    });
    return drawn[0]!;
  };

  it("reads from the right when it is Persian, so its beginning is kept", () => {
    expect(label("سلام دنیا!")).toEqual({
      x: 192,
      textAlign: "right",
      direction: "rtl",
    });
    expect(label("Hello")).toEqual({
      x: 8,
      textAlign: "left",
      direction: "ltr",
    });
  });
});
