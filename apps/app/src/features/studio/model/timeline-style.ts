import { COARSE_POINTER } from "./pointer";
import { ROW } from "./timeline-layout";

/** Room before the start of the design, so its first handle and 0:00 label are never clipped. */
export const PAD = 20;
/** More room after the end, for the last label of the ruler. */
export const PAD_END = 36;
export const BAR_INSET = 5;
export const BAR_HEIGHT = ROW - 2 * BAR_INSET;
/** The handles at a clip's ends: wide enough for a finger on a touch screen. */
export const HANDLE = COARSE_POINTER ? 24 : 16;
/** How far a selected clip's handles can be pressed outside it with a finger: a full 44 pixel target. */
export const HANDLE_REACH = COARSE_POINTER
  ? { side: 44 - HANDLE, above: (44 - BAR_HEIGHT) / 2 }
  : { side: 0, above: 0 };
/** The touch target of the design's end handle. */
export const DURATION_HANDLE = COARSE_POINTER ? 44 : 28;
/** How close, in screen pixels, a clip's edge has to come to a line to lock onto it. */
export const SNAP_DISTANCE = COARSE_POINTER ? 8 : 4;
/**
 * With a finger the playhead stands still in the middle and the timeline is pulled under it, as in every phone's video
 * editor: the finger never covers the moment it is looking for. A mouse keeps the playhead that moves.
 */
export const FIXED_PLAYHEAD = COARSE_POINTER;
/** Room before the start (and after the end) so that both can come under a playhead that stands in the middle. */
export const leadOf = (viewWidth: number) =>
  FIXED_PLAYHEAD ? Math.max(0, viewWidth / 2 - PAD) : 0;
/** Rows drawn beyond the ones in view, so a scroll never shows an empty row. */
export const OVERSCAN_ROWS = 2;

// Artwork on a canvas, not UI: the colours are the same in every theme.
/** Each kind of object has its colour on the timeline, so a glance tells a text from a video. */
export const CLIP_COLORS: Record<string, string> = {
  text: "rgba(124, 58, 237, 0.72)",
  icon: "rgba(13, 148, 136, 0.72)",
  video: "#1e293b",
  card: "rgba(180, 83, 9, 0.78)",
  image: "rgba(2, 132, 199, 0.72)",
};
export const CLIP_FALLBACK = "#475569";
export const CLIP_OUTLINE = "#ffffff";
/** The line shown where a dragged edge has locked onto another. */
export const SNAP_GUIDE = "#facc15";
/** The rest of a video's file beyond its clip: how far the clip's edges can still be pulled. */
export const MEDIA_REACH = "rgba(59,130,246,0.22)";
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
