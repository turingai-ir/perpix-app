import { visualWordOrder } from "./caption-bidi";
import type { CaptionTemplate } from "./template";

/** Frames are laid out for this height; real sizes scale from it. */
export const REFERENCE_HEIGHT = 1080;
export const SPACE_RATIO = 0.28;

/** Free space on a 9:16 frame that social apps cover with their own buttons and text. */
export const REELS_SAFE = { top: 0.14, bottom: 0.35, side: 0.06 };

/** The sizes a page is laid out with, for a frame `height` pixels high. */
export const pageMetrics = (template: CaptionTemplate, height: number) => {
  const { base, box } = template;
  const scale = height / REFERENCE_HEIGHT;
  const fontSize = base.font.size * scale;
  return {
    scale,
    fontSize,
    lineHeight: fontSize * base.text.lineHeight,
    padding: box.enabled ? box.padding * scale : 0,
  };
};

export interface PageLayoutInput {
  template: CaptionTemplate;
  /** What each word says, for putting Persian and Latin words in their visual order. */
  texts: readonly string[];
  /** How wide each word is once drawn, from whoever can measure text. */
  widths: readonly number[];
  direction: "ltr" | "rtl";
  width: number;
  height: number;
}

export interface LaidOutRow {
  /** The words of the row, in reading order. */
  indices: number[];
  /** The same words, left to right on the screen. */
  order: number[];
  /** Where the row's middle is, from the middle of the block. */
  restY: number;
  width: number;
}

export interface PageLayout {
  scale: number;
  fontSize: number;
  lineHeight: number;
  padding: number;
  space: number;
  rows: LaidOutRow[];
  /** For each word: its row, and where its middle is from the middle of the block. */
  words: Array<{ row: number; restX: number }>;
  blockWidth: number;
  blockHeight: number;
  /** Half the height of the block with its box. */
  halfBox: number;
  centerX: number;
  centerY: number;
  boxWidth: number;
  boxHeight: number;
}

/**
 * Where the words of a page go: pure arithmetic on the widths it is given, so a
 * page lays out the same wherever the words were measured.
 */
export const layoutPage = ({
  template,
  texts,
  widths,
  direction,
  width,
  height,
}: PageLayoutInput): PageLayout => {
  const { base, layout } = template;
  const { scale, fontSize, lineHeight, padding } = pageMetrics(
    template,
    height,
  );
  const rtl = direction === "rtl";

  // Greedy line breaking on the measured widths.
  const space = fontSize * SPACE_RATIO;
  const sideRoom = layout.safeZone === "reels" ? 1 - 2 * REELS_SAFE.side : 1;
  const limit = width * Math.min(layout.maxWidth, sideRoom) - 2 * padding;
  const grouped: number[][] = [];
  let row: number[] = [];
  let rowWidth = 0;
  widths.forEach((itemWidth, index) => {
    const next = row.length ? rowWidth + space + itemWidth : itemWidth;
    if (row.length && next > limit) {
      grouped.push(row);
      row = [];
      rowWidth = 0;
    }
    rowWidth = row.length ? rowWidth + space + itemWidth : itemWidth;
    row.push(index);
  });
  if (row.length) grouped.push(row);

  const widthOf = (indices: number[]) =>
    indices.reduce((sum, index) => sum + (widths[index] ?? 0), 0) +
    space * Math.max(0, indices.length - 1);
  const blockWidth = Math.max(...grouped.map(widthOf), 0);
  const blockHeight = grouped.length * lineHeight;

  const words: PageLayout["words"] = widths.map(() => ({ row: 0, restX: 0 }));
  const rows: LaidOutRow[] = grouped.map((indices, rowIndex) => {
    const free = blockWidth - widthOf(indices);
    const shift =
      base.text.align === "center"
        ? free / 2
        : base.text.align === "left"
          ? 0
          : free;
    let cursor = rtl ? free - shift : shift;
    const order = visualWordOrder(
      indices.map((index) => texts[index] ?? ""),
      direction,
    ).map((position) => indices[position] as number);
    for (const index of order) {
      const itemWidth = widths[index] ?? 0;
      words[index] = {
        row: rowIndex,
        restX: cursor - blockWidth / 2 + itemWidth / 2,
      };
      cursor += itemWidth + space;
    }
    return {
      indices,
      order,
      restY: -blockHeight / 2 + rowIndex * lineHeight + lineHeight / 2,
      width: widthOf(indices),
    };
  });

  const edge = layout.offset * height;
  const halfBox = blockHeight / 2 + padding;
  let centerY =
    layout.anchor === "top"
      ? edge + halfBox
      : layout.anchor === "bottom"
        ? height - edge - halfBox
        : height / 2;
  if (layout.safeZone === "reels") {
    const low = height * REELS_SAFE.top + halfBox;
    const high = height * (1 - REELS_SAFE.bottom) - halfBox;
    centerY =
      high >= low ? Math.min(high, Math.max(low, centerY)) : (low + high) / 2;
  }

  return {
    scale,
    fontSize,
    lineHeight,
    padding,
    space,
    rows,
    words,
    blockWidth,
    blockHeight,
    halfBox,
    centerX: width / 2,
    centerY,
    boxWidth: blockWidth + 2 * padding,
    boxHeight: 2 * halfBox,
  };
};
