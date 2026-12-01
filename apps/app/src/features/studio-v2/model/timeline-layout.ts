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
