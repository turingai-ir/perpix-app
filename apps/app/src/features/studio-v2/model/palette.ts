/** The colours an object can take, as theme-independent values: the canvas is artwork, not UI. */
export const PALETTE = {
  ink: "#18181b",
  white: "#ffffff",
  red: "#ef4444",
  orange: "#f97316",
  yellow: "#eab308",
  green: "#22c55e",
  blue: "#3b82f6",
  purple: "#8b5cf6",
} as const;

export type PaletteName = keyof typeof PALETTE;

export const PALETTE_NAMES = Object.keys(PALETTE) as PaletteName[];

export const DEFAULT_COLOR: string = PALETTE.ink;
