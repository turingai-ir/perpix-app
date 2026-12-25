import { COARSE_POINTER } from "./pointer";
import { DEFAULT_DURATION } from "./timeline";

/** The height of a row on the timeline, kept compact so the video canvas stays large on phones. */
export const ROW = COARSE_POINTER ? 40 : 36;
export const RULER = COARSE_POINTER ? 28 : 24;
/** The most rows shown before the tracks scroll. */
export const MAX_VISIBLE_ROWS = 3;
/** The panel's header height, and the padding under the tracks, in pixels. */
const HEADER = 40;
const FOOTER = 4;
/** The height of the row of tools that cut, trim, copy and delete. */
export const TIMELINE_TOOLS = 48;

/** The tracks' height for `rows` rows. */
export const tracksHeight = (rows: number) =>
  Math.min(Math.max(rows, 1), MAX_VISIBLE_ROWS) * ROW;

/** How tall the whole panel is for `rows` objects, so the screen can leave room for it. */
export const timelinePanelHeight = (rows: number) =>
  HEADER + TIMELINE_TOOLS + RULER + tracksHeight(rows) + FOOTER;

export const TIMELINE_HEADER = HEADER;

/**
 * The timeline shows five seconds across at a zoom of 1; zooming in spreads them out. Zoomed all the way out,
 * the longest design (ten minutes) fits across.
 */
export const MIN_ZOOM = 1 / 120;
export const MAX_ZOOM = 8;
export const ZOOM_STEP = 1.5;
export const clampZoom = (zoom: number, max = MAX_ZOOM) =>
  Math.min(Math.max(zoom, MIN_ZOOM), max);

/**
 * The zoom that shows all of a design of `duration`. With a finger the playhead stands in the middle, so the design
 * gets half of the width: it is then in view whole wherever the playhead is.
 */
export const fitZoom = (duration: number) =>
  DEFAULT_DURATION / duration / (COARSE_POINTER ? 2 : 1);

/** On a phone a long design opens with ten seconds across: squeezed into the width its clips are too small to touch. */
const TOUCH_OPENING_ZOOM = 0.5;

/** The zoom the timeline opens with: the whole design in view, and never closer than five seconds across. */
export const openingZoom = (duration: number) =>
  clampZoom(
    COARSE_POINTER
      ? Math.max(TOUCH_OPENING_ZOOM, Math.min(1, fitZoom(duration)))
      : Math.min(1, fitZoom(duration)),
  );

/**
 * The widest the tracks' canvases may get. A canvas much wider than this is more than a phone's browser can hold,
 * and the page crashes: a long design zoomed in would be hundreds of thousands of pixels across.
 */
const MAX_TRACK_WIDTH = 16_000;

/** The closest the timeline can zoom in on a design of `duration`, with `basePps` pixels a second at a zoom of 1. */
export const zoomLimit = (duration: number, basePps: number) =>
  clampZoom(MAX_TRACK_WIDTH / Math.max(1, duration * basePps));
