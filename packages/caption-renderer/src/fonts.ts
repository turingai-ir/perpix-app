import type { CaptionTemplate } from "./template";

/** Every font family a template can draw with: its base and the ones its roles override. */
export const captionFamilies = (template: CaptionTemplate): string[] => {
  const families = new Set([template.base.font.family]);
  for (const role of Object.values(template.roles)) {
    if (role.family) families.add(role.family);
  }
  return [...families];
};

/**
 * Waits until the template's fonts can be drawn. A canvas silently uses a fallback
 * for a font that has not loaded, so the first frame would be wrong.
 */
export const ensureCaptionFont = async (
  template: CaptionTemplate,
): Promise<void> => {
  if (typeof document === "undefined" || !("fonts" in document)) return;
  const { weight, italic } = template.base.font;
  // A font that cannot load leaves the fallback; the caption still draws.
  await Promise.allSettled(
    captionFamilies(template).map((family) =>
      document.fonts.load(
        `${italic ? "italic " : ""}${weight} 48px "${family}"`,
        "آابپ Aa",
      ),
    ),
  );
};
