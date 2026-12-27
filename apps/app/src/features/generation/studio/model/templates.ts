import type { DynamicConfigForm } from "@/features/dynamic-config";

export type StudioMedia = "IMAGE" | "VIDEO";

export interface StudioTemplate {
  id: string;
  media: StudioMedia;
  /** Settings that help this template; a model without one of them simply keeps its own. */
  config?: Readonly<Record<string, unknown>>;
  /** Settings the template makes no sense without. */
  requires?: Readonly<Record<string, string>>;
}

export const STUDIO_TEMPLATES: readonly StudioTemplate[] = [
  { id: "productPhoto", media: "IMAGE", config: { aspect_ratio: "4:5" } },
  {
    id: "productCutout",
    media: "IMAGE",
    // The models that cut out the background only do so in a format that can hold it.
    config: { aspect_ratio: "1:1", output_format: "PNG" },
    requires: { background: "transparent" },
  },
  { id: "reelsCover", media: "IMAGE", config: { aspect_ratio: "9:16" } },
  { id: "discountPoster", media: "IMAGE", config: { aspect_ratio: "4:5" } },
  { id: "portrait", media: "IMAGE", config: { aspect_ratio: "4:5" } },
  { id: "productTeaser", media: "VIDEO", config: { aspect_ratio: "9:16" } },
  {
    id: "livePhoto",
    media: "VIDEO",
    requires: { mode: "image_to_video" },
  },
  { id: "pageIntro", media: "VIDEO", config: { aspect_ratio: "9:16" } },
];

export function getAvailableTemplates(
  media: StudioMedia,
  dynamicForm: DynamicConfigForm,
): StudioTemplate[] {
  return STUDIO_TEMPLATES.filter(
    (template) =>
      template.media === media &&
      Object.entries(template.requires ?? {}).every(([field, value]) =>
        dynamicForm.getFieldMeta(field)?.options?.includes(value),
      ),
  );
}

/** The part of a template the user fills in, such as `[اسم محصول]`. */
export function findPlaceholder(
  text: string,
): { start: number; end: number } | undefined {
  const start = text.indexOf("[");
  const end = text.indexOf("]", start);
  return start >= 0 && end > start ? { start, end: end + 1 } : undefined;
}
