import type { ExportQuality } from "./export-quality";

/** The frame rates an export can be made at. */
export const EXPORT_FPS_CHOICES = [24, 30, 60] as const;
export type ExportFps = (typeof EXPORT_FPS_CHOICES)[number];

export const isExportFps = (value: unknown): value is ExportFps =>
  (EXPORT_FPS_CHOICES as readonly unknown[]).includes(value);

/** How fast this device encoded each quality's picture, in frames a second; 0 where it cannot encode it at all. */
export type EncodingSpeeds = Record<ExportQuality, number>;

/** The room a file needs while it is made: the finished pieces and the file joined from them, and some to spare. */
const STORAGE_MARGIN = 16 * 1024 * 1024;
export const storageNeeded = (bytes: number): number =>
  Math.ceil(2.3 * bytes + STORAGE_MARGIN);

export type QualityIssue = "device" | "storage";

/** Why a quality cannot be made here, if it cannot: the device cannot encode it, or has no room for the file. */
export const qualityIssue = (
  speed: number | undefined,
  bytes: number,
  freeBytes: number,
): QualityIssue | undefined => {
  if (speed === 0) return "device";
  return freeBytes < storageNeeded(bytes) ? "storage" : undefined;
};

/** The device encodes slower than the video plays, so the export takes longer than the video is. */
export const isSlow = (speed: number | undefined, fps: number): boolean =>
  speed !== undefined && speed > 0 && speed < fps;
