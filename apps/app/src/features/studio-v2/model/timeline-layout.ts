import { COARSE_POINTER } from "./pointer";

/** The height of a row on the timeline, which for a finger is also the height of its target. */
export const ROW = COARSE_POINTER ? 52 : 44;
export const RULER = COARSE_POINTER ? 36 : 28;
/** The most rows shown before the tracks scroll. */
export const MAX_VISIBLE_ROWS = 4;
/** The panel's header height, and the padding under the tracks, in pixels. */
const HEADER = 44;
const FOOTER = 8;

/** The tracks' height for `rows` rows. */
export const tracksHeight = (rows: number) =>
  Math.min(Math.max(rows, 1), MAX_VISIBLE_ROWS) * ROW;

/** How tall the whole panel is for `rows` objects, so the screen can leave room for it. */
export const timelinePanelHeight = (rows: number) =>
  HEADER + RULER + tracksHeight(rows) + FOOTER;

export const TIMELINE_HEADER = HEADER;

/**
 * The timeline shows five seconds across at a zoom of 1; zooming in spreads them out. Zoomed all the way out,
 * the longest design (ten minutes) fits across.
 */
export const MIN_ZOOM = 1 / 120;
export const MAX_ZOOM = 16;
export const ZOOM_STEP = 1.5;
export const clampZoom = (zoom: number) =>
  Math.min(Math.max(zoom, MIN_ZOOM), MAX_ZOOM);
