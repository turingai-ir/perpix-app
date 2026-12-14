import type { PagingStyle } from "@perpix/caption-renderer";
import { Slider } from "@perpix/ui/components/slider";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { CaptionFontPicker } from "../caption-font-picker";
import type { CaptionObject } from "../caption-model";
import { withFont, withPaging } from "../caption-style";
import { ChoiceRow } from "./choice-row";
import { ColorRow } from "./color-row";
import { SwitchRow } from "./switch-row";
import { TextSizeRow } from "./text-size-row";
import {
  toHexColor,
  withShadow,
  withStrokeColor,
  withStrokeWidth,
  withTextColor,
} from "./template-edits";

const MAX_STROKE = 16;
const PAGING_STYLES: readonly PagingStyle[] = ["word", "sentence", "auto"];

interface StyleTabProps {
  object: CaptionObject;
  onChange: (patch: Partial<CaptionObject>) => void;
}

/** Size, font, paging, text colour, outline and shadow in one scrollable tab. */
export function StyleTab({ object, onChange }: StyleTabProps) {
  const { t } = useAppTranslate();
  const { template } = object;
  const { fill, stroke, shadow } = template.base;
  const set = (next: typeof template) => onChange({ template: next });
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
          onChange={(color) => set(withTextColor(template, color))}
        />
        <ColorRow
          label={t("features.studio.caption.styleControls.strokeColor")}
          value={toHexColor(stroke.color, "#000000")}
          onChange={(color) => set(withStrokeColor(template, color))}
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
      <Typography variant="footnote" tone="muted">
        {t("features.studio.caption.styleControls.presetHint")}
      </Typography>
    </div>
  );
}
