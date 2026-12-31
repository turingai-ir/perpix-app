import { useController } from "react-hook-form";
import { GemIcon } from "@animateicons/react/lucide";

import { ChoiceTile, ChoiceTileGroup } from "@perpix/ui/components/choice-tile";
import type { DynamicConfigForm } from "@/features/dynamic-config";
import { useAppTranslate } from "@/shared/hooks";
import { StudioPicker } from "./option-picker";
import { RatioShape } from "./ratio-shape";

const HINTED_RATIOS = new Set(["9:16", "4:5", "1:1", "16:9"]);

/** Says what a size such as `2K`, `1080p` or `1024x1024` is good for. */
function getResolutionHint(value: string): "fast" | "balanced" | "maximum" {
  const size = Number.parseFloat(value.replace(/[^\d.]/g, ""));
  const lines = /k/i.test(value) ? size * 1000 : size;
  if (/p$/i.test(value)) {
    if (lines >= 1080) return "maximum";
    return lines >= 720 ? "balanced" : "fast";
  }
  if (lines >= 3000) return "maximum";
  return lines >= 1800 ? "balanced" : "fast";
}

/** Picks the ratio or the resolution among what the model offers. */
export function FormatPicker({
  dynamicForm,
  fieldName,
  disabled,
}: {
  dynamicForm: DynamicConfigForm;
  fieldName: "aspect_ratio" | "resolution";
  disabled?: boolean;
}) {
  const { t } = useAppTranslate();
  const { field } = useController({
    control: dynamicForm.control,
    name: fieldName,
  });
  const meta = dynamicForm.getFieldMeta(fieldName);
  const options = (meta?.options ?? []).filter((option) => option !== null);
  if (!options.length) return null;

  const isRatio = fieldName === "aspect_ratio";
  const label = t(`common.dynamicConfig.fields.${fieldName}`, {
    defaultValue: meta?.title ?? fieldName,
  });
  const value = String(field.value ?? meta?.defaultValue ?? options[0]);
  const nameOf = (option: string) =>
    t(`common.dynamicConfig.optionLabels.${fieldName}.${option}`, {
      defaultValue: meta?.optionLabels?.[option] ?? option,
    });
  const hintOf = (option: string) => {
    if (!isRatio)
      return t(
        `pages.generation.image.studio.resolution.${getResolutionHint(option)}`,
      );
    return HINTED_RATIOS.has(option)
      ? t(`pages.generation.studio.ratios.${option.replace(":", "x")}`)
      : undefined;
  };

  return (
    <StudioPicker
      label={label}
      value={<bdi dir="ltr">{nameOf(value)}</bdi>}
      valueText={nameOf(value)}
      icon={
        isRatio ? (
          <RatioShape ratio={value} />
        ) : (
          <GemIcon aria-hidden="true" className="size-4" />
        )
      }
      disabled={disabled}
      testId={`studio-${fieldName}-control`}
    >
      {(close) => (
        <ChoiceTileGroup
          aria-label={label}
          columns={isRatio && options.length > 4 ? 3 : 2}
          value={value}
          onValueChange={(next) =>
            field.onChange(options.find((option) => String(option) === next))
          }
        >
          {options.map((option) => (
            <ChoiceTile
              key={String(option)}
              value={String(option)}
              media={
                isRatio ? <RatioShape ratio={String(option)} /> : undefined
              }
              label={<bdi dir="ltr">{nameOf(String(option))}</bdi>}
              description={hintOf(String(option))}
              onClick={close}
            />
          ))}
        </ChoiceTileGroup>
      )}
    </StudioPicker>
  );
}
