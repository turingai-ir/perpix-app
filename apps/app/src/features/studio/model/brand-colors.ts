import { readableOn, toHex } from "./color";

export interface BrandColors {
  primary: string;
  onPrimary: string;
  accent: string;
}

export const DEFAULT_BRAND_COLORS: BrandColors = {
  primary: "#6d28d9",
  onPrimary: "#ffffff",
  accent: "#facc15",
};

/** A second colour has to be this far round the wheel from the first. */
const HUE_APART = 30;

interface Bucket {
  count: number;
  r: number;
  g: number;
  b: number;
}

const hueAndSaturation = (r: number, g: number, b: number) => {
  const max = Math.max(r, g, b);
  const span = max - Math.min(r, g, b);
  if (span === 0) return { hue: 0, saturation: 0 };
  let sixth = (r - g) / span + 4;
  if (max === r) sixth = ((g - b) / span + 6) % 6;
  else if (max === g) sixth = (b - r) / span + 2;
  return { hue: sixth * 60, saturation: span / max };
};

/**
 * The colours of a logo from its RGBA pixels: the commonest strong colour, and the commonest one of another hue.
 * Clear, near white and near black pixels are its ground, not its colours. Null when nothing is left.
 */
export const colorsFromPixels = (
  data: Uint8ClampedArray | Uint8Array,
): BrandColors | null => {
  const buckets = new Map<number, Bucket>();
  for (let at = 0; at + 3 < data.length; at += 4) {
    const [r, g, b, a] = [
      data[at]!,
      data[at + 1]!,
      data[at + 2]!,
      data[at + 3]!,
    ];
    if (a < 128) continue;
    if (Math.min(r, g, b) > 235 || Math.max(r, g, b) < 25) continue;
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const bucket = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 };
    bucket.count += 1;
    bucket.r += r;
    bucket.g += g;
    bucket.b += b;
    buckets.set(key, bucket);
  }
  const ranked = [...buckets.values()]
    .map(({ count, r, g, b }) => {
      const mean = [r / count, g / count, b / count] as const;
      const { hue, saturation } = hueAndSaturation(...mean);
      return {
        hex: toHex(...mean),
        hue,
        saturation,
        weight: count * (0.2 + saturation),
      };
    })
    .sort((a, b) => b.weight - a.weight);
  const first = ranked[0];
  if (!first) return null;
  const second = ranked.find((other) => {
    const apart = Math.abs(other.hue - first.hue);
    return other.saturation > 0.2 && Math.min(apart, 360 - apart) >= HUE_APART;
  });
  return {
    primary: first.hex,
    onPrimary: readableOn(first.hex),
    accent: second?.hex ?? DEFAULT_BRAND_COLORS.accent,
  };
};
