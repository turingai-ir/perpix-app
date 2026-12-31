/** A canvas side in pixels must sit inside these bounds; the backend refuses anything else. */
export const MIN_DESIGN_SIDE = 16;
export const MAX_DESIGN_SIDE = 8000;

interface DesignSize {
  id: string;
  width: number;
  height: number;
}

/** The common social media canvases a new design can start from. A video starts vertical, as a story or a reel. */
export const DESIGN_SIZE_PRESETS: readonly DesignSize[] = [
  { id: "instagramStory", width: 1080, height: 1920 },
  { id: "instagramSquare", width: 1080, height: 1080 },
  { id: "instagramPortrait", width: 1080, height: 1350 },
  { id: "youtubeThumbnail", width: 1280, height: 720 },
  { id: "xPost", width: 1600, height: 900 },
  { id: "linkedinPost", width: 1200, height: 627 },
  { id: "facebookPost", width: 1200, height: 630 },
];

export const CUSTOM_SIZE_ID = "custom";

export const isValidSide = (side: number): boolean =>
  Number.isInteger(side) && side >= MIN_DESIGN_SIDE && side <= MAX_DESIGN_SIDE;

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** What the user typed as a side, read in any digits; NaN when it is not a whole number. */
export const parseSide = (value: string): number => {
  const latin = value
    .trim()
    .replace(/[۰-۹]/g, (digit) => String(PERSIAN_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(ARABIC_DIGITS.indexOf(digit)));
  return /^\d+$/.test(latin) ? Number(latin) : Number.NaN;
};

/** "۱۰۸۰ × ۱۳۵۰", in Persian digits without grouping. */
export const formatSize = (width: number, height: number): string => {
  const format = (side: number) =>
    side.toLocaleString("fa-IR", { useGrouping: false });
  return `${format(width)} × ${format(height)}`;
};

/**
 * Fits a video's display dimensions into the backend's allowed canvas bounds while keeping its aspect ratio.
 * Only oversized videos (> 8000px) are scaled down; standard HD/4K videos keep exact pixel dimensions.
 */
export const fitCanvasSize = (
  width: number,
  height: number,
): { width: number; height: number } => {
  const safeW = Number.isFinite(width) && width > 0 ? width : MIN_DESIGN_SIDE;
  const safeH =
    Number.isFinite(height) && height > 0 ? height : MIN_DESIGN_SIDE;
  const scale = Math.min(1, MAX_DESIGN_SIDE / Math.max(safeW, safeH));
  const clamp = (value: number) =>
    Math.min(MAX_DESIGN_SIDE, Math.max(MIN_DESIGN_SIDE, Math.round(value)));
  return {
    width: clamp(safeW * scale),
    height: clamp(safeH * scale),
  };
};

/** Strips the file extension and limits length for an initial design title from a picked video filename. */
export const videoTitleFromName = (
  fileName: string,
  fallback: string,
  maxLength: number,
): string => {
  const clean = fileName.replace(/\.[^/.]+$/, "").trim();
  if (!clean) return fallback;
  return clean.slice(0, maxLength);
};
