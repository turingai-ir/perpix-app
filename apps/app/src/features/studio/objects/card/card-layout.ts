import type { CardContent } from "./card-model";

/** Empty room round the plate, where its shadow falls: a preview cuts the picture at the object's box. */
export const CARD_MARGIN = 28;
const PRICE_CARD_WIDTH = 600;
const ORDER_WIDTH = 680;
/** A title longer than this gets two lines. */
const ONE_LINE = 22;

type CardRowKind =
  | "badge"
  | "title"
  | "old"
  | "price"
  | "handle"
  | "head"
  | "sub"
  | "note";

interface CardRow {
  kind: CardRowKind;
  top: number;
  height: number;
}

interface CardLayout {
  width: number;
  height: number;
  rows: CardRow[];
}

export const TITLE_LINE = 52;
const HEIGHTS = {
  badge: 68,
  old: 60,
  price: 118,
  handle: 96,
  head: 70,
  sub: 64,
  note: 54,
};
const GAP = 8;
const PAD = 28;

const titleLines = (title: string | undefined): number => {
  const length = title?.trim().length ?? 0;
  if (length === 0) return 0;
  return length > ONE_LINE ? 2 : 1;
};

/**
 * Where the parts of a card stand, in units of its own. It does not measure text, so the box is the same on every
 * device and in a worker; text that does not fit its row is shrunk when it is drawn.
 */
export const layoutCard = (content: CardContent): CardLayout => {
  if (content.variant === "handle") {
    const letters = content.text?.length ?? 0;
    const width = Math.min(600, Math.max(280, letters * 26 + 150));
    return {
      width,
      height: HEIGHTS.handle + CARD_MARGIN * 2,
      rows: [{ kind: "handle", top: CARD_MARGIN, height: HEIGHTS.handle }],
    };
  }
  const order = content.variant === "order";
  const discount = content.variant === "discount";
  const parts: [CardRowKind, number][] = order
    ? [
        ["head", HEIGHTS.head],
        ["sub", content.text?.trim() ? HEIGHTS.sub : 0],
        ["note", content.note?.trim() ? HEIGHTS.note : 0],
      ]
    : [
        ["badge", discount ? HEIGHTS.badge : 0],
        ["title", titleLines(content.title) * TITLE_LINE],
        ["old", discount ? HEIGHTS.old : 0],
        ["price", HEIGHTS.price],
      ];
  let top = CARD_MARGIN + PAD;
  const rows: CardRow[] = [];
  for (const [kind, height] of parts) {
    if (height === 0) continue;
    rows.push({ kind, top, height });
    top += height + GAP;
  }
  return {
    width: order ? ORDER_WIDTH : PRICE_CARD_WIDTH,
    height: top - GAP + PAD + CARD_MARGIN,
    rows,
  };
};
