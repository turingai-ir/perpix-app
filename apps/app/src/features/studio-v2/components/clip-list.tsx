import { memo } from "react";

import { useAppTranslate } from "@/shared/hooks";
import { endOf, formatTime } from "../model/timeline";
import { definitionOf, type DesignObject } from "../objects/registry";

/**
 * Every clip, for the keyboard and screen readers, which cannot reach the canvas. It is rendered again only when
 * the objects change, not when the rows are scrolled.
 */
export const ClipList = memo(function ClipList({
  objects,
  onSelect,
}: {
  objects: readonly DesignObject[];
  onSelect: (id: string) => void;
}) {
  const { t } = useAppTranslate();
  return (
    <ul className="sr-only">
      {objects.map((object) => (
        <li key={object.id}>
          <button type="button" onClick={() => onSelect(object.id)}>
            {t("features.studioV2.timeline.clip", {
              name: definitionOf(object).describe(object),
              start: formatTime(object.start),
              end: formatTime(endOf(object)),
            })}
          </button>
        </li>
      ))}
    </ul>
  );
});
