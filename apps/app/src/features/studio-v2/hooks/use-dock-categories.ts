import type { DockCategory } from "../components/design-dock";
import { TOOL_CATEGORIES } from "../model/tool-categories";
import { ALL_DEFINITIONS } from "../objects/registry";

/** The dock's tools, grouped by category, from the kinds of object there are. */
export function useDockCategories(
  onPick: (kind: string) => void,
  onBackground: () => void,
): DockCategory[] {
  return TOOL_CATEGORIES.map((category) => ({
    ...(category.id === "background" ? { onSelect: onBackground } : {}),
    ...category,
    tools: ALL_DEFINITIONS.filter(
      ({ add: tool }) => tool.category === category.id,
    ).map(({ kind, add: tool }) => ({
      kind,
      labelKey: tool.labelKey,
      Icon: tool.Icon,
      onSelect: () => onPick(kind),
    })),
  }));
}
