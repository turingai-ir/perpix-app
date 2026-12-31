import { textDirection } from "@perpix/caption-renderer";

import type { ObjectPainter, Painter } from "../base";
import { BLACK, WHITE, contrast } from "../../model/color";
import { NO_FILL } from "../../model/look";
import { formatPrice, percentOff } from "../../model/price";
import { loadTextFont } from "../text/text-font";
import { wrapLines } from "../text/text-layout";
import { across, paintGlass } from "../paint-look";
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

/** The plate as its look says: solid with a soft shadow, a gradient, frosted glass, or none. */
const paintPlate = (
  painter: Painter,
  card: CardObject,
  width: number,
  height: number,
) => {
  if (card.fill === NO_FILL) return;
  const radius = card.variant === "handle" ? height : RADIUS;
  const box = { x: CARD_MARGIN, y: CARD_MARGIN, width, height };
  const path = () => {
    painter.beginPath();
    painter.roundRect(box.x, box.y, width, height, radius);
  };
  if (card.fx?.glass) {
    paintGlass(painter, path, box, card.fill);
  } else {
    // Shadows are not scaled with the drawing, so they are sized in the target's own pixels.
    const { a, b } = painter.getTransform();
    const pixels = Math.hypot(a, b);
    painter.save();
    painter.shadowColor = "rgba(0, 0, 0, 0.35)";
    painter.shadowBlur = 24 * pixels;
    painter.shadowOffsetY = 8 * pixels;
    painter.fillStyle = card.fx?.fill2
      ? across(painter, box, card.fill, card.fx.fill2)
      : card.fill;
    path();
    painter.fill();
    painter.restore();
  }
  painter.save();
  path();
  if (card.fx?.sticker) {
    painter.strokeStyle = WHITE;
    painter.lineWidth = 14;
  } else {
    painter.globalAlpha *= card.fx?.glass ? 0.4 : 0.14;
    painter.strokeStyle = card.fx?.glass ? WHITE : card.ink;
    painter.lineWidth = 2;
  }
  painter.stroke();
  painter.restore();
};

/** What the letters are filled with: the ink, or the gradient of the look. */
const inkOf = (
  painter: Painter,
  card: CardObject,
  width: number,
  height: number,
) =>
  card.fx?.ink2
    ? across(painter, { x: 0, y: 0, width, height }, card.ink, card.fx.ink2)
    : card.ink;

/** Light or shade round letters that need it: a glow, or with no plate, a shadow to be read by. */
const shadeLetters = (painter: Painter, card: CardObject) => {
  if (!card.fx?.glow && card.fill !== NO_FILL) return;
  const { a, b } = painter.getTransform();
  const pixels = Math.hypot(a, b);
  painter.shadowColor = card.fx?.glow ?? "rgba(0, 0, 0, 0.6)";
  painter.shadowBlur = (card.fx?.glow ? 36 : 14) * pixels;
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
  const behind = card.fill === NO_FILL ? BLACK : card.fill;
  const stands = contrast(card.accent, behind) >= 1.6;
  const fill = stands ? card.accent : card.ink;
  painter.fillStyle = fill;
  painter.beginPath();
  painter.roundRect(x - width / 2, y - 30, width, 60, 30);
  painter.fill();
  painter.fillStyle =
    contrast(fill, behind) > contrast(fill, card.ink) ? behind : card.ink;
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
  painter.fillStyle = inkOf(painter, card, x * 2, top + height);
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
    shadeLetters(painter, card);
    for (const row of layout.rows) {
      const y = row.top + row.height / 2;
      if (row.kind === "badge") paintBadge(painter, card, x, y);
      else if (row.kind === "title") {
        paintTitle(painter, card, x, row.top, row.height, maxWidth);
      } else if (row.kind === "old") paintOld(painter, card, x, y, maxWidth);
      else if (row.kind === "price" && card.price !== undefined) {
        painter.fillStyle = inkOf(painter, card, layout.width, layout.height);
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
        painter.fillStyle = inkOf(painter, card, layout.width, layout.height);
        const run = { ...ORDER_LINES[row.kind], text };
        drawLine(painter, run, card.fontFamily, x, y, maxWidth);
      } else if (row.kind === "handle") {
        painter.fillStyle = inkOf(painter, card, layout.width, layout.height);
        const run = { text: card.text ?? "", size: 44, weight: 700 };
        drawLine(painter, run, card.fontFamily, x, y, width - 56);
      }
    }
    painter.restore();
  },
};
