import { clearMeasureCache } from "@perpix/caption-renderer";

/**
 * The fonts a user brought, made drawable. A font is added to the page's (or the worker's) font set under its
 * family; a caption then draws with it like with any font. It has no React and no page-only calls, so the editor
 * and the export worker both use it.
 */
const registered = new Set<string>();
let epoch = 0;
const listeners = new Set<() => void>();

/** Moves on whenever a font becomes drawable: captions drawn before it must be drawn again. */
export const fontEpoch = (): number => epoch;

export const subscribeFonts = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const isFontRegistered = (family: string): boolean =>
  registered.has(family);

/** The set fonts are added to: the page's, or a worker's own. */
const fontSet = (): FontFaceSet | undefined =>
  typeof document === "undefined"
    ? (globalThis as { fonts?: FontFaceSet }).fonts
    : document.fonts;

/** Makes `family` drawable from the font file's bytes; false when the file is not a font this browser opens. */
export async function registerFont(
  family: string,
  data: ArrayBuffer,
): Promise<boolean> {
  if (registered.has(family)) return true;
  const fonts = fontSet();
  if (!fonts || typeof FontFace === "undefined") return false;
  try {
    // A file may be a variable font with a weight axis, or a static one: one range serves both.
    const face = new FontFace(family, data, { weight: "100 900" });
    await face.load();
    fonts.add(face);
  } catch {
    return false;
  }
  registered.add(family);
  clearMeasureCache();
  epoch += 1;
  listeners.forEach((listener) => listener());
  return true;
}

/** Makes every font of a request drawable, for the export worker. A font that fails leaves the fallback. */
export async function registerFonts(
  fonts: Readonly<Record<string, ArrayBuffer>> | undefined,
): Promise<void> {
  if (!fonts) return;
  await Promise.all(
    Object.entries(fonts).map(([family, data]) => registerFont(family, data)),
  );
}
