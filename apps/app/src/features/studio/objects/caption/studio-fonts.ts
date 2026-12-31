import { registerFont } from "./font-registry";

export interface StudioFontPreset {
  family: string;
  label: string;
  url: string;
}

/** Curated built-in Persian caption fonts shipped with Studio so users can pick custom styles immediately. */
export const STUDIO_SAMPLE_FONTS: readonly StudioFontPreset[] = [
  {
    family: "Digi Aladin",
    label: "علاالدین",
    url: "/fonts/studio/digi-aladin-bold.woff2",
  },
  {
    family: "Digi Darya",
    label: "دریا",
    url: "/fonts/studio/digi-darya-bold.woff2",
  },
  {
    family: "Far Khodkar",
    label: "خودکار",
    url: "/fonts/studio/far-khodkar.woff2",
  },
];

const BY_FAMILY = new Map(
  STUDIO_SAMPLE_FONTS.map((font) => [font.family, font]),
);
const cachedBytes = new Map<string, Promise<ArrayBuffer | null>>();

export const isStudioFont = (family: string): boolean => BY_FAMILY.has(family);

/** Fetches and caches the raw bytes of a built-in Studio font so both the editor and export worker can draw it. */
export function loadStudioFontData(
  family: string,
): Promise<ArrayBuffer | null> {
  const preset = BY_FAMILY.get(family);
  if (!preset) return Promise.resolve(null);
  let pending = cachedBytes.get(family);
  if (!pending) {
    pending = fetch(preset.url)
      .then((response) => (response.ok ? response.arrayBuffer() : null))
      .catch(() => null);
    cachedBytes.set(family, pending);
  }
  return pending;
}

/** Ensures every built-in sample font is registered in `document.fonts` for live chip & canvas previews. */
export async function ensureStudioFontsLoaded(): Promise<void> {
  await Promise.all(
    STUDIO_SAMPLE_FONTS.map(async ({ family }) => {
      const data = await loadStudioFontData(family);
      if (data) await registerFont(family, data);
    }),
  );
}
