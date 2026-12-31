import { REFERENCE_TEMPLATES } from "@perpix/caption-renderer";
import type { CaptionPreset } from "./preset";

/**
 * The designed styles the admin also starts from, shipped with the app so they show at once and offline. Their
 * `uuid` is the shared key (`style_01`…), which no stored preset can have.
 */
export const BUILT_IN_PRESETS: CaptionPreset[] = Object.entries(
  REFERENCE_TEMPLATES,
).map(([key, { title, tags, template }], index) => ({
  uuid: key,
  name: title,
  tags,
  config: template as unknown as CaptionPreset["config"],
  schema_version: 1,
  is_active: true,
  sort_order: index,
}));
