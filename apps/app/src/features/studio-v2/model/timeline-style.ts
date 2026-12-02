import { COARSE_POINTER } from "./pointer";
import { ROW } from "./timeline-layout";

/** Room before the start of the design, so its first handle can be reached. */
export const PAD = 14;
/** More room after the end, for the last label of the ruler. */
export const PAD_END = 30;
export const BAR_INSET = 4;
export const BAR_HEIGHT = ROW - 2 * BAR_INSET;
/** The handles at a clip's ends: wide enough for a finger on a touch screen. */
export const HANDLE = COARSE_POINTER ? 24 : 16;
/** The touch target of the design's end handle. */
export const DURATION_HANDLE = COARSE_POINTER ? 44 : 28;
/** How close, in screen pixels, a clip's edge has to come to a line to lock onto it. */
export const SNAP_DISTANCE = 4;
/** Rows drawn beyond the ones in view, so a scroll never shows an empty row. */
export const OVERSCAN_ROWS = 2;

// Artwork on a canvas, not UI: the colours are the same in every theme.
export const BAR = "#475569";
export const BAR_SELECTED = "#3b82f6";
export const BAR_TEXT = "#ffffff";
export const HANDLE_COLOR = "rgba(255,255,255,0.85)";
export const RULER_TEXT = "#94a3b8";
export const GRID = "rgba(148,163,184,0.25)";
export const PLAYHEAD = "#f43f5e";
export const BEYOND = "rgba(0,0,0,0.25)";
export const END_HANDLE = "#94a3b8";

/** Where a time falls on the canvas, in pixels. */
export const timeToX = (time: number, pixelsPerSecond: number) =>
  PAD + time * pixelsPerSecond;
