import type { Facing } from "./camera";

export interface PartInfo {
  n: number;
  /** Seconds. */
  duration: number;
  /** Where the script was when the part began and ended, in pixels of scroll. */
  from: number;
  to: number;
}

export interface Part extends PartInfo {
  blob: Blob;
}

export interface TakeShot {
  facing: Facing;
  /** The size of the camera's picture when the first part began. */
  width: number;
  height: number;
  /** How the screen was held then, for checking a phone. */
  screen: string;
}

/** A video being recorded in parts. */
export interface Take extends TakeShot {
  id: string;
  at: number;
  /** It was put in a design; it is kept a while in case that went wrong. */
  used: boolean;
  parts: Part[];
}

export const totalDuration = (parts: readonly PartInfo[]): number =>
  parts.reduce((sum, part) => sum + part.duration, 0);

export const nextPartNumber = (parts: readonly PartInfo[]): number =>
  parts.reduce((highest, part) => Math.max(highest, part.n), 0) + 1;

/** Where the script goes on from. */
export const scrollAfter = (parts: readonly PartInfo[]): number =>
  parts.at(-1)?.to ?? 0;

export const isUpright = ({
  width,
  height,
}: {
  width: number;
  height: number;
}): boolean => height >= width;

/** A used take is only a way back for a short while: it is as big as the video. */
const KEEP_USED_MS = 24 * 60 * 60_000;

export const isStale = (take: Pick<Take, "used" | "at">, now: number) =>
  take.used && now - take.at > KEEP_USED_MS;

/** About what a second takes at the recorder's bitrate. */
const BYTES_PER_SECOND = 800_000;
const WARN_SECONDS = 120;

/** Too little room for the next two minutes and the copy made of them at the end. */
export const isSpaceLow = (free: number, secondsLeft: number): boolean =>
  free < Math.min(secondsLeft, WARN_SECONDS) * BYTES_PER_SECOND * 2;
