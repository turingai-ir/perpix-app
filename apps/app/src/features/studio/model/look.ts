import { z } from "zod";

import { BLACK, WHITE, readableOn } from "./color";
import { DEFAULT_BRAND_COLORS, type BrandColors } from "./brand-colors";

/**
 * The ready-made looks a card or a text can wear. A look is written into the object as plain colours and effects,
 * so a painter never needs this list and a later change of the list leaves old designs as they were.
 */
export const LOOK_IDS = [
  "mine",
  "glassLight",
  "glassDark",
  "sunset",
  "ocean",
  "violet",
  "gradientText",
  "neon",
  "sticker",
  "marker",
  "light",
  "dark",
  "plain",
] as const;
export type LookId = (typeof LOOK_IDS)[number];

/** What a look adds to plain colours. */
export const fxSchema = z.object({
  /** The second colour of a gradient behind. */
  fill2: z.string().optional(),
  /** The second colour of gradient letters. */
  ink2: z.string().optional(),
  /** Behind is frosted glass: the video blurred, tinted with the fill. */
  glass: z.boolean().optional(),
  /** Light coming off the letters. */
  glow: z.string().optional(),
  /** A thick white edge, as on a sticker. */
  sticker: z.boolean().optional(),
  /** The colour behind follows each line, as a marker does. */
  marker: z.boolean().optional(),
});
export type Fx = z.infer<typeof fxSchema>;

interface Look {
  /** What is behind; none for letters alone. */
  fill?: string;
  ink: string;
  fx?: Fx;
}

const gradient = (fill: string, fill2: string): Look => ({
  fill,
  ink: WHITE,
  fx: { fill2 },
});

const LOOKS: Record<Exclude<LookId, "mine">, Look> = {
  glassLight: { fill: WHITE, ink: "#111111", fx: { glass: true } },
  glassDark: { fill: BLACK, ink: WHITE, fx: { glass: true } },
  sunset: gradient("#e11d48", "#f59e0b"),
  ocean: gradient("#1d4ed8", "#0891b2"),
  violet: gradient("#6d28d9", "#db2777"),
  gradientText: { ink: "#fde047", fx: { ink2: "#fb7185" } },
  neon: { ink: WHITE, fx: { glow: "#22d3ee" } },
  sticker: { fill: "#e11d48", ink: WHITE, fx: { sticker: true } },
  marker: { fill: "#facc15", ink: "#111111", fx: { marker: true } },
  light: { fill: WHITE, ink: BLACK },
  dark: { fill: BLACK, ink: WHITE },
  plain: { ink: WHITE },
};

const lookOf = (id: LookId, brand: BrandColors): Look =>
  id === "mine"
    ? { fill: brand.primary, ink: readableOn(brand.primary) }
    : LOOKS[id];

/** A card with no plate. */
export const NO_FILL = "transparent";

/** What a look writes on a card. */
export const cardLook = (
  id: LookId,
  brand: BrandColors = DEFAULT_BRAND_COLORS,
) => {
  const { fill = NO_FILL, ink, fx } = lookOf(id, brand);
  return { look: id, fill, ink, accent: brand.accent, fx };
};

/** What a look writes on a text: it takes over the outline and shadow the text had. */
export const textLook = (
  id: LookId,
  brand: BrandColors = DEFAULT_BRAND_COLORS,
) => {
  const { fill, ink, fx } = lookOf(id, brand);
  return {
    look: id,
    color: ink,
    highlight: fill,
    fx,
    strokeWidth: 0,
    // Letters with nothing behind them need their own shade to be read over any picture.
    shadow: fill === undefined && !fx?.glow,
  };
};
