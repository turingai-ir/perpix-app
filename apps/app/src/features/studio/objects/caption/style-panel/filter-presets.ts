import { PRESET_TAGS, type PresetTag } from "@perpix/caption-renderer";

import type { CaptionPreset } from "../presets/preset";

export interface PresetGroup {
  key: "ready" | "system" | "mine";
  items: CaptionPreset[];
}

export interface PresetCategory {
  tag: PresetTag;
  /** How many styles are filed under it. */
  count: number;
}

/**
 * The ready-made, system and the user's own styles as groups, empty ones left out, narrowed to names containing
 * `query` and, when a category is picked, to the styles filed under it.
 */
export function groupPresets(
  data: { system: CaptionPreset[]; mine: CaptionPreset[] } | undefined,
  query: string,
  ready: CaptionPreset[] = [],
  tag: PresetTag | string | null = null,
): PresetGroup[] {
  const needle = query.trim().toLowerCase();
  const groups: PresetGroup[] = [
    { key: "ready", items: ready },
    { key: "system", items: data?.system ?? [] },
    { key: "mine", items: data?.mine ?? [] },
  ];
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (p) =>
          (!needle || p.name.toLowerCase().includes(needle)) &&
          (!tag || (p.tags ?? []).includes(tag)),
      ),
    }))
    .filter((group) => group.items.length > 0);
}

/** The categories `presets` are filed under, in the package's order, each with how many styles it holds. */
export function presetCategories(
  presets: readonly CaptionPreset[],
): PresetCategory[] {
  return PRESET_TAGS.map((tag) => ({
    tag,
    count: presets.filter((p) => (p.tags ?? []).includes(tag)).length,
  })).filter((category) => category.count > 0);
}
