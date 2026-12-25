import type { ExportLimits } from "@/features/pricing";
import type { DesignDocument } from "./document";

export interface ExportGate {
  /** The day's videos are used up. */
  spent: boolean;
  /** How many are left today; null when the plan does not count. */
  left: number | null;
  /** The design is longer than the plan's videos: only this many seconds of its start are made. */
  cutTo: number | null;
}

export const OPEN_GATE: ExportGate = { spent: false, left: null, cutTo: null };

/** What the plan lets be made now, of a design `duration` seconds long, after `made` videos today. */
export const exportGate = (
  limits: ExportLimits | null,
  duration: number,
  made: number,
): ExportGate => {
  if (!limits) return OPEN_GATE;
  const { maxSeconds, perDay } = limits;
  const left = perDay === null ? null : Math.max(0, perDay - made);
  return {
    spent: left === 0,
    left,
    cutTo: maxSeconds !== null && duration > maxSeconds ? maxSeconds : null,
  };
};

/** The design's first `seconds`: what starts later is left out, and what runs past them ends there. */
export const firstSeconds = (
  document: DesignDocument,
  seconds: number,
): DesignDocument => ({
  ...document,
  duration: Math.min(document.duration, seconds),
  objects: document.objects
    .filter((object) => object.start < seconds)
    .map((object) =>
      object.start + object.duration > seconds
        ? { ...object, duration: seconds - object.start }
        : object,
    ),
});
