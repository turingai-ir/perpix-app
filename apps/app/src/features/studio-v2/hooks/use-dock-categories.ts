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
    tools: [...ALL_DEFINITIONS]
      // The video comes first: what the editor is for starts from it.
      .sort((a, b) => Number(b.kind === "video") - Number(a.kind === "video"))
      .flatMap(({ kind, add }) =>
        add?.category === category.id
          ? [
              {
                kind,
                labelKey: add.labelKey,
                Icon: add.Icon,
                onSelect: () => onPick(kind),
              },
            ]
          : [],
      ),
  }));
}
