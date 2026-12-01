import { Input } from "@perpix/ui/components/input";
import { Typography } from "@perpix/ui/components/typography";
import {
  RadioGroup,
  RadioGroupCard,
  RadioGroupItem,
} from "@perpix/ui/components/radio-group";
import { useAppTranslate } from "@/shared/hooks";
import {
  CUSTOM_SIZE_ID,
  DESIGN_SIZE_PRESETS,
  formatSize,
  MAX_DESIGN_SIDE,
  MIN_DESIGN_SIDE,
} from "../model/design-sizes";
import { SizeThumb } from "./size-thumb";

interface SizePickerProps {
  value: string;
  onValueChange: (id: string) => void;
  customWidth: string;
  customHeight: string;
  onCustomWidthChange: (value: string) => void;
  onCustomHeightChange: (value: string) => void;
  customError: boolean;
}

/** The common social canvases, and a size of the user's own. */
export function SizePicker({
  value,
  onValueChange,
  customWidth,
  customHeight,
  onCustomWidthChange,
  onCustomHeightChange,
  customError,
}: SizePickerProps) {
  const { t } = useAppTranslate();
  const limits = t("features.studioV2.create.customLimits", {
    min: MIN_DESIGN_SIDE.toLocaleString("fa-IR"),
    max: MAX_DESIGN_SIDE.toLocaleString("fa-IR", { useGrouping: false }),
  });

  return (
    <div className="flex flex-col gap-block">
      <RadioGroup
        value={value}
        onValueChange={(id) => onValueChange(String(id))}
        aria-label={t("features.studioV2.create.sizeLabel")}
        className="grid grid-cols-1 gap-group sm:grid-cols-2"
      >
        {DESIGN_SIZE_PRESETS.map((size) => {
          const name = t(`features.studioV2.sizes.${size.id}`);
          const dimensions = formatSize(size.width, size.height);
          return (
            <RadioGroupCard key={size.id} className="items-center gap-2 p-2">
              <RadioGroupItem
                value={size.id}
                aria-label={`${name} ${dimensions}`}
              />
              <span className="flex min-w-0 flex-1 flex-col">
                <Typography
                  render={<span />}
                  variant="subhead"
                  weight="medium"
                  truncate
                >
                  {name}
                </Typography>
                <Typography
                  render={<span />}
                  variant="footnote"
                  tone="muted"
                  numeric
                >
                  {dimensions}
                </Typography>
              </span>
              <SizeThumb width={size.width} height={size.height} />
            </RadioGroupCard>
          );
        })}
        <RadioGroupCard className="items-center gap-2 p-2 sm:col-span-2">
          <RadioGroupItem
            value={CUSTOM_SIZE_ID}
            aria-label={t("features.studioV2.sizes.custom")}
          />
          <Typography render={<span />} variant="subhead" weight="medium">
            {t("features.studioV2.sizes.custom")}
          </Typography>
        </RadioGroupCard>
      </RadioGroup>

      {value === CUSTOM_SIZE_ID ? (
        <div className="grid grid-cols-2 gap-group">
          <Input
            size="sm"
            label={t("features.studioV2.create.width")}
            value={customWidth}
            onChange={(event) => onCustomWidthChange(event.target.value)}
            inputMode="numeric"
            enterKeyHint="next"
            autoComplete="off"
            error={customError}
          />
          <Input
            size="sm"
            label={t("features.studioV2.create.height")}
            value={customHeight}
            onChange={(event) => onCustomHeightChange(event.target.value)}
            inputMode="numeric"
            enterKeyHint="done"
            autoComplete="off"
            error={customError}
          />
          <Typography
            variant="footnote"
            tone={customError ? "destructive" : "muted"}
            className="col-span-2"
          >
            {limits}
          </Typography>
        </div>
      ) : null}
    </div>
  );
}
