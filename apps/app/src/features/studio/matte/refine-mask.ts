import type { SubjectMask } from "@perpix/caption-renderer";

export interface RefineOptions {
  /** Confidence (0 to 1) at which a pixel counts as the subject. Lower than a half: text hides rather than shows. */
  threshold: number;
  /** How wide the soft step around the threshold is, in confidence. */
  softness: number;
  /** Pixels the subject grows by, so a loose edge (hair, a hand) still stands in front of the text. */
  grow: number;
  /** Pixels of blur on the edge afterwards. */
  feather: number;
}

/** Tuned for the 256 pixel mask of the selfie model. */
export const DEFAULT_REFINE: RefineOptions = {
  threshold: 0.35,
  softness: 0.15,
  grow: 3,
  feather: 2,
};

const smoothstep = (low: number, high: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - low) / (high - low)));
  return t * t * (3 - 2 * t);
};

/** Slides a window of `2 * radius + 1` over each row (or column) and keeps `pick` of it. */
const slide = (
  source: Uint8Array,
  width: number,
  height: number,
  radius: number,
  vertical: boolean,
  pick: "max" | "mean",
) => {
  const out = new Uint8Array(source.length);
  const lines = vertical ? width : height;
  const length = vertical ? height : width;
  const step = vertical ? width : 1;
  const lineStep = vertical ? 1 : width;
  for (let line = 0; line < lines; line++) {
    const base = line * lineStep;
    for (let i = 0; i < length; i++) {
      const from = Math.max(0, i - radius);
      const to = Math.min(length - 1, i + radius);
      let best = 0;
      let sum = 0;
      for (let j = from; j <= to; j++) {
        const value = source[base + j * step];
        if (value > best) best = value;
        sum += value;
      }
      out[base + i * step] =
        pick === "max" ? best : Math.round(sum / (to - from + 1));
    }
  }
  return out;
};

/**
 * The raw mask of a small model has a soft, loose edge and misses thin parts. This sharpens it around a lower
 * threshold, grows it a few pixels and blurs the edge, so the subject covers the text a little more than it
 * should instead of a little less.
 */
export function refineMask(
  mask: SubjectMask,
  options: RefineOptions = DEFAULT_REFINE,
): SubjectMask {
  const { width, height } = mask;
  const { threshold, softness, grow, feather } = options;
  let data = new Uint8Array(mask.data.length);
  for (let i = 0; i < data.length; i++) {
    data[i] = Math.round(
      smoothstep(
        threshold - softness,
        threshold + softness,
        mask.data[i] / 255,
      ) * 255,
    );
  }
  if (grow > 0) {
    data = slide(data, width, height, grow, false, "max");
    data = slide(data, width, height, grow, true, "max");
  }
  if (feather > 0) {
    data = slide(data, width, height, feather, false, "mean");
    data = slide(data, width, height, feather, true, "mean");
  }
  return { data, width, height };
}
