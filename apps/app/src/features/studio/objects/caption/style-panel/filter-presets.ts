import type { CaptionPreset } from "../presets/preset";

export interface PresetGroup {
  key: "ready" | "system" | "mine";
  items: CaptionPreset[];
}

/** The ready-made, system and the user's own styles as groups, empty ones left out, narrowed to names containing `query`. */
export function groupPresets(
  data: { system: CaptionPreset[]; mine: CaptionPreset[] } | undefined,
  query: string,
  ready: CaptionPreset[] = [],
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
      items: needle
        ? group.items.filter((p) => p.name.toLowerCase().includes(needle))
        : group.items,
    }))
    .filter((group) => group.items.length > 0);
}
