/** The height of a row on the timeline, which is also the height of a thumb's target. */
export const ROW = 36;
export const RULER = 28;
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

/** The timeline shows five seconds across at a zoom of 1; zooming in spreads them out. */
export const MIN_ZOOM = 1;
export const MAX_ZOOM = 16;
export const ZOOM_STEP = 1.5;
export const clampZoom = (zoom: number) =>
  Math.min(Math.max(zoom, MIN_ZOOM), MAX_ZOOM);
