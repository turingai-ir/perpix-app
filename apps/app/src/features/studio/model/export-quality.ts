/** How sharp an exported video is: what the user picks, from the sharpest to the smallest file. */
export const EXPORT_QUALITIES = ["ultra", "high", "medium", "low"] as const;
export type ExportQuality = (typeof EXPORT_QUALITIES)[number];

export const DEFAULT_EXPORT_QUALITY: ExportQuality = "high";

/** The longest side of the video for each quality, in pixels: 4K, 1080p, 720p and 480p for a vertical or wide design. */
export const QUALITY_MAX_SIDE: Record<ExportQuality, number> = {
  ultra: 3840,
  high: 1920,
  medium: 1280,
  low: 854,
};

export const isExportQuality = (value: unknown): value is ExportQuality =>
  (EXPORT_QUALITIES as readonly unknown[]).includes(value);

/** The encoder's own level for each quality, on its 0 to 1 scale (mediabunny's `high`, `medium` and `low`). */
const QUALITY_LEVEL: Record<ExportQuality, number> = {
  ultra: 0.75,
  high: 0.75,
  medium: 0.5,
  low: 0.25,
};

/** A video of 1080p at 30 frames a second is aimed at this many bits a second for a factor of 1, in H.264. */
const REFERENCE_BITRATE = 3_000_000;
const REFERENCE_PIXELS = 1920 * 1080;
/** What a sound track of a video is aimed at, in bits a second. */
const SOUND_BITRATE = 128_000;

/**
 * How much of its target the encoder really uses, from a measured minute of speech on camera (a video of 73 s at
 * 1080 by 1920 came out at 40.0, 12.3 and 5.2 MiB for a target of 55, 14 and 4.3). It spends well under its aim on
 * the sharpest setting and over it on the smallest; one clip is not a law, so the estimate is only "about".
 */
const TYPICAL_USE: Record<ExportQuality, number> = {
  ultra: 0.75,
  high: 0.75,
  medium: 0.9,
  low: 1.2,
};

/**
 * About how big the file of an export is, in bytes: the bitrate the encoder aims for (it grows a little less than
 * with the number of pixels, and with the quality), as much of it as the encoder typically uses, over the length,
 * with a sound track if there is one. A picture that hardly moves comes out smaller, a busy one larger.
 */
export const estimatedExportBytes = (
  quality: ExportQuality,
  size: { width: number; height: number },
  duration: number,
  hasSound: boolean,
): number => {
  const scale = Math.pow((size.width * size.height) / REFERENCE_PIXELS, 0.95);
  const factor = 0.3 * Math.exp(2.5538 * QUALITY_LEVEL[quality]);
  const bitsPerSecond =
    REFERENCE_BITRATE * scale * factor * TYPICAL_USE[quality] +
    (hasSound ? SOUND_BITRATE : 0);
  return (bitsPerSecond * duration) / 8;
};
