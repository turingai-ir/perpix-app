import { textDirection } from "@perpix/caption-renderer";

import type { ObjectPainter, Painter } from "../base";
import { contrast } from "../../model/color";
import { formatPrice, percentOff } from "../../model/price";
import { loadTextFont } from "../text/text-font";
import { wrapLines } from "../text/text-layout";
import { CARD_MARGIN, TITLE_LINE, layoutCard } from "./card-layout";
import type { CardObject } from "./card-model";
import { drawAmount, drawLine, fontFor } from "./card-text";

const RADIUS = 40;
const INSET = 36;
const TITLE = { size: 38, weight: 500 };
/** The lines of the order strip: what to do, where, and the small print. */
const ORDER_LINES = {
  head: { size: 50, weight: 800 },
  sub: { size: 46, weight: 700 },
  note: { size: 38, weight: 500 },
};

/** The plate with its soft shadow and a hairline that keeps it apart from a video of its own colour. */
const paintPlate = (
  painter: Painter,
  card: CardObject,
  width: number,
  height: number,
) => {
  const radius = card.variant === "handle" ? height : RADIUS;
  // Shadows are not scaled with the drawing, so they are sized in the target's own pixels.
  const { a, b } = painter.getTransform();
  const pixels = Math.hypot(a, b);
  painter.save();
  painter.shadowColor = "rgba(0, 0, 0, 0.35)";
  painter.shadowBlur = 24 * pixels;
  painter.shadowOffsetY = 8 * pixels;
  painter.fillStyle = card.fill;
  painter.beginPath();
  painter.roundRect(CARD_MARGIN, CARD_MARGIN, width, height, radius);
  painter.fill();
  painter.restore();
  painter.save();
  painter.globalAlpha *= 0.14;
  painter.strokeStyle = card.ink;
  painter.lineWidth = 2;
  painter.stroke();
  painter.restore();
};

const paintBadge = (
  painter: Painter,
  card: CardObject,
  x: number,
  y: number,
) => {
  const percent = percentOff(card.oldPrice ?? 0, card.price ?? 0);
  if (percent === null) return;
  const text = `${formatPrice(percent)}٪ ${card.offLabel}`;
  const run = { size: 34, weight: 800 };
  fontFor(painter, run, card.fontFamily);
  const width = Math.min(420, painter.measureText(text).width + 56);
  // An accent too close to the plate would vanish into it: the badge is then the ink's colour.
  const stands = contrast(card.accent, card.fill) >= 1.6;
  const fill = stands ? card.accent : card.ink;
  painter.fillStyle = fill;
  painter.beginPath();
  painter.roundRect(x - width / 2, y - 30, width, 60, 30);
  painter.fill();
  painter.fillStyle =
    contrast(fill, card.fill) > contrast(fill, card.ink) ? card.fill : card.ink;
  drawLine(painter, { ...run, text }, card.fontFamily, x, y, width - 32);
};

const paintTitle = (
  painter: Painter,
  card: CardObject,
  x: number,
  top: number,
  height: number,
  maxWidth: number,
) => {
  const title = card.title?.trim() ?? "";
  fontFor(painter, TITLE, card.fontFamily);
  painter.direction = textDirection(title);
  const room = Math.round(height / TITLE_LINE);
  const all = wrapLines(
    title.replace(/\s+/g, " "),
    maxWidth,
    (line) => painter.measureText(line).width,
  );
  // What does not fit the lines goes on the last one, which cuts it with an ellipsis.
  const lines = [
    ...all.slice(0, room - 1),
    all.slice(room - 1).join(" "),
  ].filter(Boolean);
  const first = top + (height - lines.length * TITLE_LINE) / 2;
  painter.fillStyle = card.ink;
  lines.forEach((text, index) => {
    const y = first + TITLE_LINE * (index + 0.5);
    drawLine(painter, { ...TITLE, text }, card.fontFamily, x, y, maxWidth);
  });
};

const paintOld = (
  painter: Painter,
  card: CardObject,
  x: number,
  y: number,
  maxWidth: number,
) => {
  if (card.oldPrice === undefined) return;
  painter.save();
  painter.globalAlpha *= 0.68;
  painter.fillStyle = card.ink;
  const { left, right } = drawAmount(
    painter,
    { text: formatPrice(card.oldPrice), size: 46, weight: 500 },
    { text: card.unit, size: 26, weight: 500 },
    card.fontFamily,
    x,
    y,
    maxWidth,
  );
  painter.fillRect(left - 6, y - 3, right - left + 12, 5);
  painter.restore();
};

export const cardPainter: ObjectPainter<CardObject> = {
  kind: "card",
  load: loadTextFont,
  paint: (painter, card) => {
    const layout = layoutCard(card);
    painter.save();
    painter.scale(card.width / layout.width, card.height / layout.height);
    const width = layout.width - CARD_MARGIN * 2;
    paintPlate(painter, card, width, layout.height - CARD_MARGIN * 2);
    const x = layout.width / 2;
    const maxWidth = width - INSET * 2;
    for (const row of layout.rows) {
      const y = row.top + row.height / 2;
      if (row.kind === "badge") paintBadge(painter, card, x, y);
      else if (row.kind === "title") {
        paintTitle(painter, card, x, row.top, row.height, maxWidth);
      } else if (row.kind === "old") paintOld(painter, card, x, y, maxWidth);
      else if (row.kind === "price" && card.price !== undefined) {
        painter.fillStyle = card.ink;
        drawAmount(
          painter,
          { text: formatPrice(card.price), size: 96, weight: 800 },
          { text: card.unit, size: 34, weight: 500 },
          card.fontFamily,
          x,
          y,
          maxWidth,
        );
      } else if (
        row.kind === "head" ||
        row.kind === "sub" ||
        row.kind === "note"
      ) {
        const written = { head: card.title, sub: card.text, note: card.note };
        const text = written[row.kind]?.trim() ?? "";
        painter.fillStyle = card.ink;
        const run = { ...ORDER_LINES[row.kind], text };
        drawLine(painter, run, card.fontFamily, x, y, maxWidth);
      } else if (row.kind === "handle") {
        painter.fillStyle = card.ink;
        const run = { text: card.text ?? "", size: 44, weight: 700 };
        drawLine(painter, run, card.fontFamily, x, y, width - 56);
      }
    }
    painter.restore();
  },
};
