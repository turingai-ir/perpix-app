import { visualWordOrder } from "./caption-bidi";
import type { CaptionTemplate } from "./template";

/** Frames are laid out for this height; real sizes scale from it. */
export const REFERENCE_HEIGHT = 1080;
export const SPACE_RATIO = 0.28;

/** Free space on a 9:16 frame that social apps cover with their own buttons and text. */
export const REELS_SAFE = {
  top: 0.14,
  bottom: 0.35,
  /** Left margin (and base side margin). */
  side: 0.06,
  /** Right margin clearing Instagram Reels / TikTok like, comment, share, and profile buttons. */
  right: 0.16,
};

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

/** A strip of the frame the words keep out of, in frame pixels: where the subject stands. */
export interface PageGap {
  /** Where its middle is, from the left edge of the frame. */
  x: number;
  width: number;
  /** The side a page of three words or more was set on, so it stays there while the gap moves. */
  prefer?: "left" | "right";
}

/** The side a page keeps unless the other one has this many times its room. */
const SIDE_STICK = 1.5;

/** How much of the text, next to each side of the gap, is faded out: a share of the text's extent. */
export const GAP_FADE = 0.05;
/** Beside a gap the words keep this share of the frame's width, so they do not touch its edges. */
const GAP_EDGE_ROOM = 0.92;
/** A page with more words than this keeps them all on one side of a gap. */
const SPLIT_MAX_WORDS = 2;

export interface PageLayoutInput {
  template: CaptionTemplate;
  /** What each word says, for putting Persian and Latin words in their visual order. */
  texts: readonly string[];
  /** How wide each word is once drawn, from whoever can measure text. */
  widths: readonly number[];
  direction: "ltr" | "rtl";
  width: number;
  height: number;
  /** Leaves a strip of the frame empty: the first words go on one side of it, the rest on the other. */
  gap?: PageGap | null;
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
  /** The gap the words were laid out around (frame pixels), or null when there is none or it could not be kept. */
  gap: PageGap | null;
  /** How far, in pixels, the text fades out next to each side of the gap. */
  gapFade: number;
  /** False when a word is wider than the room on either side of the gap, so it would be drawn over it. */
  gapFits: boolean;
}

const sideWidth = (
  widths: readonly number[],
  from: number,
  to: number,
  space: number,
) => {
  let sum = 0;
  for (let i = from; i < to; i++) sum += widths[i] ?? 0;
  return to > from ? sum + space * (to - from - 1) : 0;
};

/**
 * How many of a row's words (in reading order) go on the first side of a gap; the rest go on the other. The
 * split that makes the two sides most alike in width wins, among the ones that fit their room. Null when no
 * split fits.
 */
export const splitAroundGap = (
  widths: readonly number[],
  space: number,
  firstRoom: number,
  secondRoom: number,
): number | null => {
  let best: number | null = null;
  let bestScore = Infinity;
  for (let k = 0; k <= widths.length; k++) {
    const first = sideWidth(widths, 0, k, space);
    const second = sideWidth(widths, k, widths.length, space);
    if (first > firstRoom || second > secondRoom) continue;
    const score = Math.abs(first - second);
    const tie = Math.abs(score - bestScore) < 1e-9;
    if (score < bestScore - 1e-9 || (tie && firstRoom >= secondRoom)) {
      best = k;
      bestScore = score;
    }
  }
  return best;
};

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
  gap,
}: PageLayoutInput): PageLayout => {
  const { base, layout } = template;
  const { scale, fontSize, lineHeight, padding } = pageMetrics(
    template,
    height,
  );
  // Greedy line breaking on the measured widths.
  const space = fontSize * SPACE_RATIO;
  const reels = layout.safeZone === "reels" && height > width;
  const sideRoom = reels ? 1 - REELS_SAFE.side - REELS_SAFE.right : 1;
  const limit = width * Math.min(layout.maxWidth, sideRoom) - 2 * padding;
  const metrics: Metrics = {
    template,
    width,
    height,
    scale,
    fontSize,
    lineHeight,
    padding,
    space,
  };
  if (gap && gap.width > 0 && widths.length > 0) {
    return layoutAroundGap(
      metrics,
      { texts, widths, direction, width, height, template },
      gap,
      Math.min(limit, width * GAP_EDGE_ROOM),
    );
  }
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

  // Rebalance wrapped rows from bottom up so short orphan last lines pull words down cleanly.
  for (let i = grouped.length - 1; i > 0; i -= 1) {
    const prev = grouped[i - 1]!;
    const curr = grouped[i]!;
    while (prev.length > 1) {
      const candidate = prev[prev.length - 1]!;
      const nextCurr = [candidate, ...curr];
      const nextPrev = prev.slice(0, -1);
      const currW = widthOf(curr);
      const prevW = widthOf(prev);
      const nextCurrW = widthOf(nextCurr);
      const nextPrevW = widthOf(nextPrev);
      if (nextCurrW > limit) break;
      if (Math.abs(nextPrevW - nextCurrW) >= Math.abs(prevW - currW)) break;
      prev.pop();
      curr.unshift(candidate);
    }
  }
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
    // The template's left and right are the screen's, whichever way the words run.
    let cursor = shift;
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

  return finishLayout(
    metrics,
    rows,
    words,
    blockWidth,
    blockHeight,
    0,
    null,
    true,
  );
};

interface Metrics {
  template: CaptionTemplate;
  width: number;
  height: number;
  scale: number;
  fontSize: number;
  lineHeight: number;
  padding: number;
  space: number;
}

/** Puts the block of laid-out rows on the frame, with `shiftX` the block's middle is from the frame's. */
const finishLayout = (
  m: Metrics,
  rows: LaidOutRow[],
  words: PageLayout["words"],
  blockWidth: number,
  blockHeight: number,
  shiftX: number,
  gap: PageGap | null,
  gapFits: boolean,
): PageLayout => {
  const { layout } = m.template;
  const { width, height, padding } = m;
  const edge = layout.offset * height;
  const halfBox = blockHeight / 2 + padding;
  let centerY =
    layout.anchor === "top"
      ? edge + halfBox
      : layout.anchor === "bottom"
        ? height - edge - halfBox
        : height / 2;
  const reels = layout.safeZone === "reels" && height > width;
  if (reels) {
    const low = height * REELS_SAFE.top + halfBox;
    const high = height * (1 - REELS_SAFE.bottom) - halfBox;
    centerY =
      high >= low ? Math.min(high, Math.max(low, centerY)) : (low + high) / 2;
  }
  const safeShiftX =
    reels && !gap ? ((REELS_SAFE.side - REELS_SAFE.right) / 2) * width : 0;

  return {
    scale: m.scale,
    fontSize: m.fontSize,
    lineHeight: m.lineHeight,
    padding,
    space: m.space,
    rows,
    words,
    blockWidth,
    blockHeight,
    halfBox,
    centerX: width / 2 + shiftX + safeShiftX,
    centerY,
    boxWidth: blockWidth + 2 * padding,
    boxHeight: 2 * halfBox,
    gap,
    gapFade: gap ? Math.max(0, blockWidth - gap.width) * GAP_FADE : 0,
    gapFits,
  };
};

/**
 * The words laid out in rows that leave `gap` empty: in each row the first words hug the gap on the side
 * reading starts from (the left for Latin, the right for Persian) and the rest hug it on the other side.
 */
const layoutAroundGap = (
  m: Metrics,
  input: PageLayoutInput,
  gap: PageGap,
  limit: number,
): PageLayout => {
  const { texts, widths, direction, width } = input;
  const { space, lineHeight } = m;
  const rtl = direction === "rtl";
  const gapLeft = gap.x - width / 2 - gap.width / 2;
  const gapRight = gapLeft + gap.width;
  const leftRoom = Math.max(0, gapLeft + limit / 2);
  const rightRoom = Math.max(0, limit / 2 - gapRight);
  let chosen: PageGap["prefer"];
  let firstRoom = rtl ? rightRoom : leftRoom;
  let secondRoom = rtl ? leftRoom : rightRoom;
  // Three words or more read best as one block on the side with more room: words alternating between the two
  // sides from row to row lose their order. Two words still stand one on each side.
  if (widths.length >= SPLIT_MAX_WORDS + 1) {
    const firstSide = rtl ? "right" : "left";
    const keepFirst =
      gap.prefer === undefined
        ? firstRoom >= secondRoom
        : gap.prefer === firstSide
          ? firstRoom * SIDE_STICK >= secondRoom
          : firstRoom > secondRoom * SIDE_STICK;
    if (keepFirst) secondRoom = 0;
    else firstRoom = 0;
    chosen = keepFirst === !rtl ? "left" : "right";
  }
  const at = (index: number) => widths[index] ?? 0;
  const splitOf = (indices: number[]) =>
    splitAroundGap(indices.map(at), space, firstRoom, secondRoom);

  let fits = true;
  const grouped: Array<{ indices: number[]; split: number }> = [];
  let row: number[] = [];
  const close = () => {
    if (row.length === 0) return;
    const split = splitOf(row) ?? (firstRoom >= secondRoom ? row.length : 0);
    if (splitOf(row) === null) fits = false;
    grouped.push({ indices: row, split });
    row = [];
  };
  widths.forEach((_, index) => {
    if (row.length > 0 && splitOf([...row, index]) === null) close();
    row.push(index);
  });
  close();

  const blockHeight = grouped.length * lineHeight;
  const words: PageLayout["words"] = widths.map(() => ({ row: 0, restX: 0 }));
  const absolute: number[] = widths.map(() => 0);
  let minX = Infinity;
  let maxX = -Infinity;
  const rowEnds: Array<[number, number]> = [];

  grouped.forEach(({ indices, split }, rowIndex) => {
    const first = indices.slice(0, split);
    const second = indices.slice(split);
    const left = rtl ? second : first;
    const right = rtl ? first : second;
    let rowMin = Infinity;
    let rowMax = -Infinity;
    const place = (side: number[], from: number) => {
      const order = visualWordOrder(
        side.map((index) => texts[index] ?? ""),
        direction,
      ).map((position) => side[position] as number);
      let cursor = from;
      for (const index of order) {
        words[index] = { row: rowIndex, restX: 0 };
        absolute[index] = cursor + at(index) / 2;
        rowMin = Math.min(rowMin, cursor);
        cursor += at(index) + space;
        rowMax = Math.max(rowMax, cursor - space);
      }
    };
    const leftWidth =
      left.reduce((sum, index) => sum + at(index), 0) +
      space * Math.max(0, left.length - 1);
    place(left, gapLeft - leftWidth);
    place(right, gapRight);
    rowEnds.push([rowMin, rowMax]);
    minX = Math.min(minX, rowMin);
    maxX = Math.max(maxX, rowMax);
  });
  minX = Math.min(minX, gapLeft);
  maxX = Math.max(maxX, gapRight);

  const blockWidth = maxX - minX;
  const mid = (minX + maxX) / 2;
  const rows: LaidOutRow[] = grouped.map(({ indices }, rowIndex) => {
    const order = [...indices].sort(
      (a, b) => (absolute[a] ?? 0) - (absolute[b] ?? 0),
    );
    for (const index of indices) {
      words[index] = {
        row: rowIndex,
        restX: (absolute[index] ?? 0) - mid,
      };
    }
    const [lo, hi] = rowEnds[rowIndex] ?? [0, 0];
    return {
      indices,
      order,
      restY: -blockHeight / 2 + rowIndex * lineHeight + lineHeight / 2,
      width: Math.max(0, hi - lo),
    };
  });

  const placed = chosen ? { ...gap, prefer: chosen } : gap;
  return finishLayout(
    m,
    rows,
    words,
    blockWidth,
    blockHeight,
    mid,
    placed,
    fits,
  );
};
