import { colorsFromPixels, type BrandColors } from "./brand-colors";

/** The longest side of the logo kept, and the smallest it is shrunk to before the file is refused. */
const LOGO_SIDE = 512;
const MIN_LOGO_SIDE = 128;
/** The longest data address a logo may take: it travels in every design it is put on. */
export const MAX_LOGO_CHARS = 90_000;
const MAX_LOGO_BYTES = 8 * 1024 * 1024;
export const LOGO_ACCEPT = "image/png,image/jpeg,image/webp";
const SAMPLE_SIDE = 32;

export interface Logo {
  /** A PNG or WebP data address. */
  src: string;
  width: number;
  height: number;
}

export class LogoRejected extends Error {
  constructor(readonly reason: "type" | "size" | "broken" | "complex") {
    super(`The logo was rejected: ${reason}`);
    this.name = "LogoRejected";
  }
}

/** Why a file cannot be a logo, judged before it is read. SVG is refused: it can carry scripts and links. */
export const logoProblem = (file: {
  type: string;
  size: number;
}): "type" | "size" | null => {
  if (!LOGO_ACCEPT.split(",").includes(file.type)) return "type";
  return file.size > MAX_LOGO_BYTES ? "size" : null;
};

/** The picture at `LOGO_SIDE` or smaller, shrunk until its data address is short enough. */
export function encodeToLimit(
  width: number,
  height: number,
  encode: (width: number, height: number) => string,
): Logo {
  let side = Math.min(LOGO_SIDE, Math.max(width, height));
  for (;;) {
    const scale = side / Math.max(width, height);
    const size = {
      width: Math.max(1, Math.round(width * scale)),
      height: Math.max(1, Math.round(height * scale)),
    };
    const src = encode(size.width, size.height);
    if (!/^data:image\/(png|webp);base64,/.test(src)) {
      throw new LogoRejected("broken");
    }
    if (src.length <= MAX_LOGO_CHARS) return { src, ...size };
    if (side <= MIN_LOGO_SIDE) throw new LogoRejected("complex");
    side = Math.max(MIN_LOGO_SIDE, Math.floor(side * 0.8));
  }
}

const drawn = (bitmap: ImageBitmap, width: number, height: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new LogoRejected("broken");
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, width, height);
  return { canvas, context };
};

/** A picked picture as a small logo, and the colours found in it. Nothing leaves the device. */
export async function readLogo(
  file: File,
): Promise<{ logo: Logo; colors: BrandColors | null }> {
  const problem = logoProblem(file);
  if (problem) throw new LogoRejected(problem);
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  }).catch(() => {
    throw new LogoRejected("broken");
  });
  try {
    // A browser without WebP encoding gives a PNG, which is kept as it is.
    const logo = encodeToLimit(bitmap.width, bitmap.height, (width, height) =>
      drawn(bitmap, width, height).canvas.toDataURL("image/webp", 0.9),
    );
    const sample = drawn(bitmap, SAMPLE_SIDE, SAMPLE_SIDE).context;
    const colors = colorsFromPixels(
      sample.getImageData(0, 0, SAMPLE_SIDE, SAMPLE_SIDE).data,
    );
    return { logo, colors };
  } finally {
    bitmap.close();
  }
}

/** Extracts dominant colours from an existing saved logo data URL without re-uploading. */
export async function extractColorsFromDataUrl(
  src: string,
): Promise<BrandColors | null> {
  const response = await fetch(src).catch(() => null);
  if (!response?.ok) return null;
  const blob = await response.blob();
  const bitmap = await createImageBitmap(blob).catch(() => null);
  if (!bitmap) return null;
  try {
    const sample = drawn(bitmap, SAMPLE_SIDE, SAMPLE_SIDE).context;
    return colorsFromPixels(
      sample.getImageData(0, 0, SAMPLE_SIDE, SAMPLE_SIDE).data,
    );
  } finally {
    bitmap.close();
  }
}
