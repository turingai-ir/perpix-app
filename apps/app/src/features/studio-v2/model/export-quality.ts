/** How sharp an exported video is: what the user picks, from the sharpest to the smallest file. */
export const EXPORT_QUALITIES = ["high", "medium", "low"] as const;
export type ExportQuality = (typeof EXPORT_QUALITIES)[number];

export const DEFAULT_EXPORT_QUALITY: ExportQuality = "high";

/** The longest side of the video for each quality, in pixels: 1080p, 720p and 480p for a vertical or wide design. */
export const QUALITY_MAX_SIDE: Record<ExportQuality, number> = {
  high: 1920,
  medium: 1280,
  low: 854,
};

export const isExportQuality = (value: unknown): value is ExportQuality =>
  (EXPORT_QUALITIES as readonly unknown[]).includes(value);
