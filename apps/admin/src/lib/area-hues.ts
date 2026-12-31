import type { Hue } from "@perpix/ui/lib/hue";

/**
 * The colour of each part of the panel. What the user app has too keeps its colour from there (AI magenta, studio
 * violet, files amber); security and the tools are nobody's product and stay neutral.
 */
export const AREA_HUES = {
  users: "cyan",
  finance: "green",
  ai: "magenta",
  studio: "violet",
  files: "amber",
} as const satisfies Record<string, Hue>;
