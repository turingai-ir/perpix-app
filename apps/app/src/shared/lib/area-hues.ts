import type { Hue } from "@perpix/ui/lib/hue";

/** The one colour of each part of the product: in the menus, on its cards and in what it shows. */
export const AREA_HUES = {
  image: "magenta",
  video: "cyan",
  studio: "violet",
  gallery: "amber",
  developers: "green",
} as const satisfies Record<string, Hue>;
