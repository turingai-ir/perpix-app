import { describe, expect, it, vi } from "vite-plus/test";

import { EMPTY_DOCUMENT } from "../../model/document";
import { cardLook } from "../../model/look";
import type { Painter } from "../base";
import { CARD_MARGIN, layoutCard } from "./card-layout";
import {
  cardObjectSchema,
  createCardObject,
  withContent,
  type CardContent,
} from "./card-model";
import { cardPainter } from "./card-painter";

const words = { unit: "تومان", offLabel: "تخفیف" };
const discount: CardContent = {
  variant: "discount",
  title: "کفش کتانی",
  price: 120_000,
  oldPrice: 150_000,
  ...words,
};
const make = (content: CardContent) =>
  createCardObject(content, cardLook("mine"), EMPTY_CANVAS, {
    start: 1,
    duration: 4,
  });
const EMPTY_CANVAS = { width: 1080, height: 1920 };

/** A painter that notes what is written, with letters half their size wide. */
const recorder = () => {
  const texts: { text: string; direction: string; size: number }[] = [];
  const bars: number[][] = [];
  const painter = {
    font: "",
    direction: "ltr",
    globalAlpha: 1,
    getTransform: () => ({ a: 1, b: 0 }),
    measureText(text: string) {
      return { width: text.length * size() * 0.5 };
    },
    fillText(text: string) {
      texts.push({ text, direction: painter.direction, size: size() });
    },
    fillRect: (...box: number[]) => bars.push(box),
    ...Object.fromEntries(
      [
        "save",
        "restore",
        "scale",
        "beginPath",
        "roundRect",
        "fill",
        "stroke",
      ].map((name) => [name, vi.fn()]),
    ),
  };
  const size = () => Number(/(\d+(\.\d+)?)px/.exec(painter.font)?.[1] ?? 10);
  return { painter: painter as unknown as Painter, texts, bars };
};

describe("layoutCard", () => {
  it("stacks the badge, title, old price and price inside the margin", () => {
    const { rows, height } = layoutCard(discount);
    expect(rows.map((row) => row.kind)).toEqual([
      "badge",
      "title",
      "old",
      "price",
    ]);
    rows.slice(1).forEach((row, index) => {
      const above = rows[index]!;
      expect(row.top).toBeGreaterThanOrEqual(above.top + above.height);
    });
    const last = rows.at(-1)!;
    expect(last.top + last.height).toBeLessThan(height - CARD_MARGIN);
  });

  it("gives a long title two lines and no title none", () => {
    const one = layoutCard(discount).height;
    const two = layoutCard({ ...discount, title: "ا".repeat(60) }).height;
    const none = layoutCard({ ...discount, title: undefined }).height;
    expect(two).toBeGreaterThan(one);
    expect(none).toBeLessThan(one);
  });
});

describe("card objects", () => {
  it("is read back by its schema and keeps its width when its words change", () => {
    const card = make(discount);
    expect(cardObjectSchema.parse(card)).toEqual(card);
    const plain = withContent(card, {
      variant: "price",
      oldPrice: undefined,
      title: undefined,
    });
    expect(plain.width).toBeCloseTo(card.width);
    expect(plain.height).toBeLessThan(card.height);
  });

  it("writes the percent, a struck old price and the price, each with its direction", () => {
    const { painter, texts, bars } = recorder();
    cardPainter.paint(painter, make(discount), EMPTY_DOCUMENT.duration);
    const written = texts.map((t) => t.text);
    expect(written).toContain("۲۰٪ تخفیف");
    expect(written).toContain("۱۲۰٬۰۰۰");
    expect(written).toContain("۱۵۰٬۰۰۰");
    expect(written).toContain("کفش کتانی");
    expect(texts.every((t) => t.direction === "rtl")).toBe(true);
    expect(bars).toHaveLength(1);
  });

  it("cuts a very long title to two lines with an ellipsis", () => {
    const { painter, texts } = recorder();
    const title = "یک محصول خیلی خاص ".repeat(6).trim();
    cardPainter.paint(painter, make({ ...discount, title }), 0);
    const lines = texts.filter((t) => t.text.includes("محصول"));
    expect(lines).toHaveLength(2);
    expect(lines[1]!.text.endsWith("…")).toBe(true);
  });
});
