import type { Anchor } from "@perpix/caption-renderer";
import { useAppTranslate } from "@/shared/hooks";
import type { CaptionObject } from "../caption-model";
import { withAnchor, withSafeZone } from "../caption-style";
import { ChoiceRow } from "./choice-row";
import { SwitchRow } from "./switch-row";

const ANCHORS: Anchor[] = ["top", "middle", "bottom"];

interface PositionTabProps {
  object: CaptionObject;
  canvas?: { width: number; height: number };
  onChange: (patch: Partial<CaptionObject>) => void;
}

/** Tolerance in canvas pixels before treating a caption as manually moved off its anchor. */
const DRAG_TOLERANCE = 4;

/** Where the caption sits, and whether it stays clear of the social apps' buttons. */
export function PositionTab({ object, canvas, onChange }: PositionTabProps) {
  const { t } = useAppTranslate();
  const { template } = object;
  const centered = canvas
    ? { x: canvas.width / 2, y: canvas.height / 2 }
    : undefined;
  const moved = Boolean(
    centered &&
    (Math.abs(object.x - centered.x) > DRAG_TOLERANCE ||
      Math.abs(object.y - centered.y) > DRAG_TOLERANCE),
  );
  const choices = ANCHORS.map((anchor) => ({
    value: anchor,
    label: t(`features.studio.caption.anchors.${anchor}`),
  }));
  return (
    <div className="divide-y divide-border/50 rounded-card glass-flat">
      <ChoiceRow
        label={t("features.studio.caption.position")}
        choices={choices}
        value={moved ? undefined : template.layout.anchor}
        onChoose={(anchor) =>
          onChange({
            template: withAnchor(template, anchor),
            ...centered,
          })
        }
      />
      <SwitchRow
        label={t("features.studio.caption.safeZone")}
        hint={t("features.studio.caption.safeZoneHint")}
        checked={template.layout.safeZone === "reels"}
        onCheckedChange={(reels) =>
          onChange({
            template: withSafeZone(template, reels),
            ...centered,
          })
        }
      />
    </div>
  );
}
