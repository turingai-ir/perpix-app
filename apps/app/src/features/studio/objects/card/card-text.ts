import { textDirection } from "@perpix/caption-renderer";

import type { Painter } from "../base";
import { fontOf } from "../text/text-layout";

export interface TextRun {
  text: string;
  size: number;
  weight: number;
}

/** The smallest a line is shrunk to before its end is cut off, as a share of its size. */
const MIN_SHRINK = 0.6;

export const fontFor = (
  painter: Painter,
  { size, weight }: Omit<TextRun, "text">,
  family: string | undefined,
): void => {
  painter.font = fontOf(size, weight, family);
};

/**
 * One line, centred on `x`, shrunk to fit `maxWidth` and then cut with an ellipsis. Its direction is set from its
 * own words: nothing around it says which way it reads, least of all in a worker.
 */
export const drawLine = (
  painter: Painter,
  run: TextRun,
  family: string | undefined,
  x: number,
  y: number,
  maxWidth: number,
): void => {
  painter.direction = textDirection(run.text);
  painter.textAlign = "center";
  painter.textBaseline = "middle";
  fontFor(painter, run, family);
  const wide = painter.measureText(run.text).width;
  if (wide > maxWidth) {
    const size = run.size * Math.max(MIN_SHRINK, maxWidth / wide);
    fontFor(painter, { ...run, size }, family);
  }
  let text = run.text;
  while (text.length > 1 && painter.measureText(text).width > maxWidth) {
    text = `${text.replace(/…$/, "").slice(0, -1)}…`;
  }
  painter.fillText(text, x, y);
};

/**
 * A number and its unit as one line, the number first as Persian reads it (on the right). Both are placed by hand,
 * so no bidi rule can swap them.
 */
export const drawAmount = (
  painter: Painter,
  amount: TextRun,
  unit: TextRun,
  family: string | undefined,
  x: number,
  y: number,
  maxWidth: number,
): { left: number; right: number } => {
  const gap = amount.size * 0.16;
  const measure = (run: TextRun) => {
    fontFor(painter, run, family);
    return painter.measureText(run.text).width;
  };
  const natural = measure(amount) + gap + measure(unit);
  const shrink = Math.min(1, maxWidth / natural);
  const big = { ...amount, size: amount.size * shrink };
  const small = { ...unit, size: unit.size * shrink };
  const total = natural * shrink;
  const right = x + total / 2;
  const left = x - total / 2;
  painter.direction = "rtl";
  painter.textBaseline = "middle";
  fontFor(painter, big, family);
  painter.textAlign = "right";
  painter.fillText(big.text, right, y);
  fontFor(painter, small, family);
  painter.textAlign = "left";
  painter.fillText(small.text, left, y + (big.size - small.size) * 0.2);
  return { left, right };
};
