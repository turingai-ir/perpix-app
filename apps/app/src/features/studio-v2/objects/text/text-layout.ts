/** The space one line takes, as a multiple of the font size. */
export const LINE_HEIGHT = 1.5;
export const FONT_NAME = "Dastkhat";
const FONT_FAMILY = `${FONT_NAME}, system-ui, sans-serif`;

/** Measures how wide a piece of text is, in the font the text is drawn in. */
export type MeasureText = (text: string) => number;

/** The font, as a canvas `font` string. */
export const fontOf = (fontSize: number, weight = 400): string =>
  `${weight} ${fontSize}px ${FONT_FAMILY}`;

const RTL_LETTER = /[֐-ࣿיִ-﷿ﹰ-﻿]/;
const ANY_LETTER = /\p{L}/u;

/** Whether the text reads right to left: decided by its first letter, as a browser would. */
export const isRtl = (text: string): boolean => {
  const first = [...text].find((char) => ANY_LETTER.test(char));
  return first !== undefined && RTL_LETTER.test(first);
};

/**
 * Breaks `text` into lines no wider than `maxWidth`, at spaces. A new line in the text stays a new line, and a
 * single word wider than the box stays whole on its own line.
 */
export const wrapLines = (
  text: string,
  maxWidth: number,
  measure: MeasureText,
): string[] =>
  text.split("\n").flatMap((paragraph) => {
    const lines: string[] = [];
    let line = "";
    for (const word of paragraph.split(" ")) {
      const next = line ? `${line} ${word}` : word;
      if (line && measure(next) > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    lines.push(line);
    return lines;
  });

/** How tall `lineCount` lines of `fontSize` are. */
export const textHeight = (lineCount: number, fontSize: number): number =>
  Math.max(1, lineCount) * fontSize * LINE_HEIGHT;

/** The height a box of `width` needs to hold `text`. */
export const fitHeight = (
  text: string,
  fontSize: number,
  width: number,
  measure: MeasureText,
): number => textHeight(wrapLines(text, width, measure).length, fontSize);
