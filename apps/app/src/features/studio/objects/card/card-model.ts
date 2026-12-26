import { z } from "zod";

import { BASE_DEFAULTS, baseObjectSchema, type CanvasSize } from "../base";
import type { Timing } from "../../model/timeline";
import { BLACK, WHITE, readableOn } from "../../model/color";
import {
  DEFAULT_BRAND_COLORS,
  type BrandColors,
} from "../../model/brand-colors";
import { layoutCard } from "./card-layout";

const price = z.number().int().nonnegative();

/** A price, a discount, how to order or a page's name on a plate. One object, so it moves as one. */
export const cardObjectSchema = baseObjectSchema.extend({
  kind: z.literal("card"),
  variant: z.enum(["price", "discount", "handle", "order"]),
  title: z.string().max(120).optional(),
  price: price.optional(),
  oldPrice: price.optional(),
  /** The page's name, for the handle; where to order, for the order strip. */
  text: z.string().max(120).optional(),
  /** The last, small line of the order strip. */
  note: z.string().max(60).optional(),
  /** The words drawn with the numbers, kept here because painters have no translations. */
  unit: z.string().default("تومان"),
  offLabel: z.string().default("تخفیف"),
  fill: z.string(),
  ink: z.string(),
  accent: z.string(),
  fontFamily: z.string().optional(),
  /** What "ready to sell" put here, so putting it again replaces it. */
  role: z.enum(["handle", "order", "price"]).optional(),
});
export type CardObject = z.infer<typeof cardObjectSchema>;
export type CardContent = Pick<
  CardObject,
  | "variant"
  | "title"
  | "price"
  | "oldPrice"
  | "text"
  | "note"
  | "unit"
  | "offLabel"
>;

export const MIN_CARD_SIZE = 64;

export const CARD_LOOKS = ["brand", "light", "dark"] as const;
export type CardLook = (typeof CARD_LOOKS)[number];
type CardColors = Pick<CardObject, "fill" | "ink" | "accent">;

/** The three looks a card can have, each from the brand's colours. */
export const cardColors = (
  look: CardLook,
  brand: BrandColors = DEFAULT_BRAND_COLORS,
): CardColors => {
  if (look === "light") {
    return { fill: WHITE, ink: BLACK, accent: brand.accent };
  }
  if (look === "dark") {
    return { fill: BLACK, ink: WHITE, accent: brand.accent };
  }
  return {
    fill: brand.primary,
    ink: readableOn(brand.primary),
    accent: brand.accent,
  };
};

/** How many canvas pixels one unit of a card's layout takes on a canvas of this size. */
export const cardUnit = (canvas: CanvasSize): number => {
  const side = Math.min(canvas.width, canvas.height);
  // A price card (600 units) then takes a little over half of a portrait frame's width.
  return (side * 0.52) / 600;
};

/** The box a card needs at `unit` pixels to a unit. */
export const cardSize = (content: CardContent, unit: number) => {
  const layout = layoutCard(content);
  return { width: layout.width * unit, height: layout.height * unit };
};

/** The card with new words, the same size of letter, and the box they need. */
export const withContent = (
  card: CardObject,
  content: Partial<CardContent>,
): CardObject => {
  const unit = card.width / layoutCard(card).width;
  const next = { ...card, ...content };
  return { ...next, ...cardSize(next, unit) };
};

/** A new price card, in the upper part of the frame, clear of the logo's corner and the apps' buttons. */
export const createCardObject = (
  content: CardContent,
  look: CardColors & { fontFamily?: string },
  canvas: CanvasSize,
  timing: Timing,
): CardObject => {
  const size = cardSize(content, cardUnit(canvas));
  const { fill, ink, accent, fontFamily } = look;
  return {
    id: crypto.randomUUID(),
    kind: "card",
    ...content,
    fill,
    ink,
    accent,
    fontFamily,
    x: canvas.width / 2,
    y: Math.max(canvas.height * 0.24, canvas.height * 0.14 + size.height / 2),
    ...size,
    rotation: 0,
    ...BASE_DEFAULTS,
    animation: {
      in: { preset: "zoom", duration: 0.3, ease: "easeOut" },
      out: { preset: "fade", duration: 0.2, ease: "easeOut" },
    },
    ...timing,
  };
};
