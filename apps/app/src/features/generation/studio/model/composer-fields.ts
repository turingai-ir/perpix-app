import type { DynamicConfigForm } from "@/features/dynamic-config";

/** These have a chip of their own in the composer; everything else is under "more settings". */
export const CHIP_FIELDS: ReadonlySet<string> = new Set([
  "mode",
  "aspect_ratio",
  "resolution",
  "duration",
]);

export const NON_SETTING_FIELDS: ReadonlySet<string> = new Set([
  "prompt",
  "reference_images",
  ...CHIP_FIELDS,
]);

const isVisible = (form: DynamicConfigForm, name: string) =>
  Boolean(form.properties[name]) && form.isFieldVisible(name);

/** The mode is read as fixed by its own schema; any other fixed or pricing-only value is nothing to choose. */
export const hasChip = (form: DynamicConfigForm, name: string): boolean =>
  isVisible(form, name) &&
  (name === "mode" || form.getFieldMeta(name)?.inputType !== "hidden");

export const hasAudioChip = (form: DynamicConfigForm): boolean =>
  isVisible(form, "generate_audio") &&
  form.properties.generate_audio?.type === "boolean";

export const hasCutoutChip = (form: DynamicConfigForm): boolean =>
  isVisible(form, "background") &&
  Boolean(form.getFieldMeta("background")?.options?.includes("transparent"));

/** What is left for the settings panel: not a chip, and not a file, which sits by the prompt. */
export function getSettingFieldNames(
  form: DynamicConfigForm,
  fieldNames: readonly string[],
  media: "IMAGE" | "VIDEO",
): string[] {
  return fieldNames.filter((name) => {
    if (name === "generate_audio" && hasAudioChip(form)) return false;
    if (name === "background" && hasCutoutChip(form)) return false;
    const type = form.getFieldMeta(name)?.inputType;
    return media === "IMAGE" || (type !== "file" && type !== "file-list");
  });
}
