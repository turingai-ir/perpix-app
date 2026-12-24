import { Slider } from "@perpix/ui/components/slider";
import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";
import { TEXT_SCALE, type CaptionObject } from "../caption-model";

interface TextSizeRowProps {
  object: CaptionObject;
  onChange: (patch: Partial<CaptionObject>, key?: string) => void;
}

const toPercent = (scale: number) => Math.round(scale * 100);

/** The text's size against its style's own; above the tabs, as it is the setting reached for most. */
export function TextSizeRow({ object, onChange }: TextSizeRowProps) {
  const { t } = useAppTranslate();
  const label = t("features.studio.caption.styleControls.textSize");
  const percent = toPercent(object.textScale ?? 1);
  return (
    <div className="flex flex-col gap-group rounded-card glass-flat p-inset">
      <div className="flex items-center justify-between gap-2">
        <Typography render={<span />} variant="subhead" weight="medium">
          {label}
        </Typography>
        <Typography render={<span />} variant="footnote" tone="muted">
          {(percent / 100).toLocaleString("fa-IR", { style: "percent" })}
        </Typography>
      </div>
      <Slider
        aria-label={label}
        min={toPercent(TEXT_SCALE.min)}
        max={toPercent(TEXT_SCALE.max)}
        step={toPercent(TEXT_SCALE.step)}
        value={percent}
        onValueChange={(value) => {
          const next = Array.isArray(value) ? (value[0] ?? percent) : value;
          onChange({ textScale: next / 100 }, "textScale");
        }}
      />
    </div>
  );
}
