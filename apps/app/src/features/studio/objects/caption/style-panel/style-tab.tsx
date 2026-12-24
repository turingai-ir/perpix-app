import type { PagingStyle } from "@perpix/caption-renderer";
import { Slider } from "@perpix/ui/components/slider";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { CaptionFontPicker } from "../caption-font-picker";
import type { CaptionObject } from "../caption-model";
import { withFont, withPaging } from "../caption-style";
import { ChoiceRow } from "./choice-row";
import { ColorRow } from "./color-row";
import { SaveStyleForm } from "./save-style-form";
import { SwitchRow } from "./switch-row";
import { TextSizeRow } from "./text-size-row";
import {
  toHexColor,
  withActiveColor,
  withKeyScale,
  withPreviousColor,
  withShadow,
  withStrokeColor,
  withStrokeWidth,
  withTextColor,
} from "./template-edits";

const MAX_STROKE = 16;
const PAGING_STYLES: readonly PagingStyle[] = ["word", "sentence", "auto"];

interface StyleTabProps {
  object: CaptionObject;
  onChange: (patch: Partial<CaptionObject>, key?: string) => void;
}

/** Size, font, paging, text colour, outline and shadow in one scrollable tab. */
export function StyleTab({ object, onChange }: StyleTabProps) {
  const { t } = useAppTranslate();
  const { template } = object;
  const { fill, stroke, shadow } = template.base;
  const set = (next: typeof template, key?: string) =>
    onChange({ template: next }, key);
  return (
    <div className="flex flex-col gap-block">
      <TextSizeRow object={object} onChange={onChange} />
      <CaptionFontPicker
        family={template.base.font.family}
        onSelect={(family) => set(withFont(template, family))}
      />
      <div className="divide-y divide-border/50 rounded-card glass-flat">
        <ChoiceRow
          label={t("features.studio.caption.paging.label")}
          choices={PAGING_STYLES.map((value) => ({
            value,
            label: t(`features.studio.caption.paging.${value}`),
          }))}
          value={template.layout.paging}
          onChoose={(paging) => set(withPaging(template, paging))}
        />
        <ColorRow
          label={t("features.studio.caption.styleControls.textColor")}
          value={toHexColor(fill.color)}
          onChange={(color) => set(withTextColor(template, color), "textColor")}
        />
        <ColorRow
          label={t("features.studio.caption.styleControls.strokeColor")}
          value={toHexColor(stroke.color, "#000000")}
          onChange={(color) =>
            set(withStrokeColor(template, color), "strokeColor")
          }
        />
        <div className="flex flex-col gap-group p-inset">
          <Typography render={<span />} variant="subhead" weight="medium">
            {t("features.studio.caption.styleControls.strokeWidth")}
          </Typography>
          <Slider
            aria-label={t("features.studio.caption.styleControls.strokeWidth")}
            min={0}
            max={MAX_STROKE}
            step={1}
            value={Math.min(MAX_STROKE, Math.round(stroke.width))}
            onValueChange={(value) =>
              set(
                withStrokeWidth(
                  template,
                  Array.isArray(value) ? (value[0] ?? 0) : value,
                ),
                "strokeWidth",
              )
            }
          />
        </div>
        <SwitchRow
          label={t("features.studio.caption.styleControls.shadow")}
          hint={t("features.studio.caption.styleControls.shadowHint")}
          checked={shadow.enabled}
          onCheckedChange={(on) => set(withShadow(template, on))}
        />
      </div>
      <div className="divide-y divide-border/50 rounded-card glass-flat">
        <ColorRow
          label={t("features.studio.caption.styleControls.activeColor")}
          value={toHexColor(
            template.states.active.color ?? fill.color,
            "#ffd400",
          )}
          onChange={(color) =>
            set(withActiveColor(template, color), "activeColor")
          }
        />
        <ColorRow
          label={t("features.studio.caption.styleControls.previousColor")}
          value={toHexColor(
            template.states.previous?.color ?? fill.color,
            "#ffffff",
          )}
          onChange={(color) =>
            set(withPreviousColor(template, color), "previousColor")
          }
        />
        <div className="flex flex-col gap-group p-inset">
          <Typography render={<span />} variant="subhead" weight="medium">
            {t("features.studio.caption.styleControls.keyScale")}
          </Typography>
          <Slider
            aria-label={t("features.studio.caption.styleControls.keyScale")}
            min={1}
            max={1.6}
            step={0.05}
            value={Math.min(1.6, Math.max(1, template.roles.key?.scale ?? 1.2))}
            onValueChange={(value) =>
              set(
                withKeyScale(
                  template,
                  Array.isArray(value) ? (value[0] ?? 1.2) : value,
                ),
                "keyScale",
              )
            }
          />
        </div>
      </div>
      <div className="flex flex-col gap-group">
        <SaveStyleForm
          object={object}
          onSaved={(preset) => onChange({ preset })}
        />
        <Typography variant="footnote" tone="muted">
          {t("features.studio.caption.styleControls.presetHint")}
        </Typography>
      </div>
    </div>
  );
}
