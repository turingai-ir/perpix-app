// Artwork colours of what is drawn on the video, not UI: the same in every theme.
export const BLACK = "#14111c";
export const WHITE = "#ffffff";

const channel = (value: number) => {
  const unit = value / 255;
  return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
};

export const toHex = (r: number, g: number, b: number): string =>
  `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;

/** The relative luminance of a `#rrggbb` colour, as WCAG measures it. */
export const luminance = (hex: string): number => {
  const value = Number.parseInt(hex.slice(1, 7), 16);
  return (
    0.2126 * channel((value >> 16) & 255) +
    0.7152 * channel((value >> 8) & 255) +
    0.0722 * channel(value & 255)
  );
};

export const contrast = (a: string, b: string): number => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (high! + 0.05) / (low! + 0.05);
};

/** White or near black, whichever reads better on `fill`. */
export const readableOn = (fill: string): string =>
  contrast(fill, WHITE) >= contrast(fill, BLACK) ? WHITE : BLACK;
