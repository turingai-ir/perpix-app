import type { Codec, CodecFamily, Tier } from "./types";

const PIXELS_4K = 3840 * 2160;
const PIXELS_1440P = 2560 * 1440;
const PIXELS_1080P = 1920 * 1080;
const PIXELS_720P = 1280 * 720;

/** The sizes an export is offered in, largest first. */
export const TIERS: readonly Tier[] = [
  { id: "4k60", pixels: PIXELS_4K, fps: 60 },
  { id: "4k30", pixels: PIXELS_4K, fps: 30 },
  { id: "1440p60", pixels: PIXELS_1440P, fps: 60 },
  { id: "1080p60", pixels: PIXELS_1080P, fps: 60 },
  { id: "1080p30", pixels: PIXELS_1080P, fps: 30 },
  { id: "720p30", pixels: PIXELS_720P, fps: 30 },
];

/** H.264 encoders refuse a side longer than this. */
export const AVC_MAX_SIDE = 4096;

const even = (value: number) => Math.max(2, 2 * Math.floor(value / 2));

/**
 * The size a design is exported at in `tier`: its own size when it fits, never larger; otherwise scaled down, keeping
 * its shape, to the tier's pixels and to `maxSide`, and rounded down to even numbers, which encoders ask for.
 */
export const tierSize = (
  design: { width: number; height: number },
  tier: Tier,
  maxSide = AVC_MAX_SIDE,
): { width: number; height: number } => {
  const { width, height } = design;
  const k = Math.min(
    1,
    Math.sqrt(tier.pixels / (width * height)),
    maxSide / Math.max(width, height),
  );
  if (k === 1) return { width, height };
  return { width: even(width * k), height: even(height * k) };
};

interface Level {
  code: string;
  /** The most of the family's unit (macroblocks or luma samples) in one second. */
  rate: number;
  /** The most of it in one frame. */
  frame: number;
}

const AVC_LEVELS: Level[] = [
  { code: "1F", rate: 108_000, frame: 3_600 },
  { code: "28", rate: 245_760, frame: 8_192 },
  { code: "2A", rate: 522_240, frame: 8_704 },
  { code: "32", rate: 589_824, frame: 22_080 },
  { code: "33", rate: 983_040, frame: 36_864 },
  { code: "34", rate: 2_073_600, frame: 36_864 },
];
const HEVC_LEVELS: Level[] = [
  { code: "93", rate: 33_177_600, frame: 983_040 },
  { code: "123", rate: 133_693_440, frame: 2_228_224 },
  { code: "150", rate: 267_386_880, frame: 8_912_896 },
  { code: "153", rate: 534_773_760, frame: 8_912_896 },
];
const AV1_LEVELS: Level[] = [
  { code: "08", rate: 133_693_440, frame: 2_228_224 },
  { code: "09", rate: 267_386_880, frame: 2_228_224 },
  { code: "12", rate: 267_386_880, frame: 8_912_896 },
  { code: "13", rate: 534_773_760, frame: 8_912_896 },
];
const VP9_LEVELS: Level[] = [
  { code: "31", rate: 36_864_000, frame: 983_040 },
  { code: "40", rate: 83_558_400, frame: 2_228_224 },
  { code: "41", rate: 160_432_128, frame: 2_228_224 },
  { code: "50", rate: 311_951_360, frame: 8_912_896 },
  { code: "51", rate: 588_251_136, frame: 8_912_896 },
];

const LEVELS: Record<CodecFamily, Level[]> = {
  avc: AVC_LEVELS,
  hevc: HEVC_LEVELS,
  av1: AV1_LEVELS,
  vp9: VP9_LEVELS,
};

/**
 * The smallest level of `family` that holds a `width` by `height` video at `fps`, or null if none does. H.264 counts
 * 16×16 macroblocks; the others count luma samples.
 */
export const levelFor = (
  family: CodecFamily,
  width: number,
  height: number,
  fps: number,
): string | null => {
  const frame =
    family === "avc"
      ? Math.ceil(width / 16) * Math.ceil(height / 16)
      : width * height;
  const level = LEVELS[family].find(
    (candidate) => frame <= candidate.frame && frame * fps <= candidate.rate,
  );
  return level ? level.code : null;
};

const CODEC_STRING: Record<CodecFamily, (level: string) => string> = {
  avc: (level) => `avc1.6400${level}`,
  hevc: (level) => `hvc1.1.6.L${level}.B0`,
  av1: (level) => `av01.0.${level}M.08`,
  vp9: (level) => `vp09.00.${level}.08`,
};

/** The WebCodecs codec of `family` for a `width` by `height` video at `fps`, or null if no level holds it. */
export const codecFor = (
  family: CodecFamily,
  width: number,
  height: number,
  fps: number,
): Codec | null => {
  const level = levelFor(family, width, height, fps);
  if (!level) return null;
  return {
    family,
    string: CODEC_STRING[family](level),
    container: family === "vp9" ? "webm" : "mp4",
  };
};

const BITS_PER_PIXEL: Record<CodecFamily, number> = {
  avc: 0.09,
  hevc: 0.055,
  av1: 0.045,
  vp9: 0.07,
};
/** Smaller frames need more bits for each pixel to look as good. */
const SMALL_FRAME_FACTOR = 1.6;

/** Bits per second for a `width` by `height` video at `fps` in `family`. To be tuned after the spike. */
export const bitrateFor = (
  family: CodecFamily,
  width: number,
  height: number,
  fps: number,
): number => {
  const bpp =
    width * height >= PIXELS_4K
      ? BITS_PER_PIXEL[family]
      : BITS_PER_PIXEL[family] * SMALL_FRAME_FACTOR;
  return Math.round(width * height * fps * bpp);
};

/** The codec families to try, most wanted first. */
export const CODEC_PREFERENCE: readonly CodecFamily[] = [
  "hevc",
  "avc",
  "av1",
  "vp9",
];

/** The codecs to try for a `width` by `height` video in `tier`, most wanted first, leaving out those no level holds. */
export const codecCandidates = (
  tier: Tier,
  width: number,
  height: number,
): Codec[] =>
  CODEC_PREFERENCE.map((family) =>
    codecFor(family, width, height, tier.fps),
  ).filter((codec): codec is Codec => codec !== null);
