/**
 * The colours that tell the parts of the product apart. One hue keeps one meaning everywhere; red is left out because it
 * means danger, and a hue never replaces a status colour.
 */
export const HUES = ["violet", "magenta", "cyan", "green", "amber"] as const;

export type Hue = (typeof HUES)[number];

/** Sets the colours of a hue for an element and what is inside it (`hue-*` in `styles/theme.css`). */
export const HUE_CLASS: Record<Hue, string> = {
  violet: "hue-violet",
  magenta: "hue-magenta",
  cyan: "hue-cyan",
  green: "hue-green",
  amber: "hue-amber",
};
