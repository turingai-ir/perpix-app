import { useEffect, useMemo } from "react";
import { useController } from "react-hook-form";
import { ClockIcon } from "@animateicons/react/lucide";

import { Slider } from "@perpix/ui/components/slider";
import { Toggle } from "@perpix/ui/components/toggle";
import {
  DynamicPromptConfigField,
  type DynamicConfigForm,
} from "@/features/dynamic-config";
import { useAppTranslate } from "@/shared/hooks";
import { getDurationOptions } from "../../video/model/duration-options";
import { StudioPicker } from "./option-picker";

const AUTO = "auto";

/** How long the video is. The slider steps over the lengths the model offers, whatever the gaps between them. */
export function DurationPicker({
  dynamicForm,
  disabled,
}: {
  dynamicForm: DynamicConfigForm;
  disabled?: boolean;
}) {
  const { t } = useAppTranslate();
  const { field } = useController({
    control: dynamicForm.control,
    name: "duration",
  });
  const meta = dynamicForm.getFieldMeta("duration");
  const schema = JSON.stringify(meta?.property);
  const values = useMemo(
    () => (schema ? getDurationOptions(JSON.parse(schema))?.values : undefined),
    [schema],
  );
  const { form } = dynamicForm;
  const defaultValue = meta?.property.default ?? meta?.defaultValue;
  const current = field.value;
  useEffect(() => {
    if (!values || values.some((value) => Object.is(value, current))) return;
    const fallback =
      values.find((value) => Object.is(value, defaultValue)) ?? values[0];
    form.setValue("duration", fallback, { shouldValidate: true });
  }, [current, defaultValue, form, values]);

  if (!meta) return null;
  const label = t("common.dynamicConfig.fields.duration");
  if (!values) {
    return (
      <DynamicPromptConfigField
        dynamicForm={dynamicForm}
        fieldName="duration"
        disabled={disabled}
      />
    );
  }

  const seconds = values.filter((value) => value !== AUTO);
  const hasAuto = seconds.length < values.length;
  const isAuto = current === AUTO;
  const index = Math.max(
    0,
    seconds.findIndex((value) => Object.is(value, current)),
  );
  const format = (value: string | number) =>
    value === AUTO
      ? t("common.dynamicConfig.optionLabels.duration.auto", {
          defaultValue: meta.optionLabels?.auto ?? AUTO,
        })
      : t("pages.generation.video.studio.durationValue", { seconds: value });
  const text = format(isAuto ? AUTO : (seconds[index] ?? AUTO));

  return (
    <StudioPicker
      label={label}
      value={text}
      valueText={text}
      icon={<ClockIcon aria-hidden="true" className="size-4" />}
      disabled={disabled}
      testId="studio-duration-control"
    >
      {() => (
        <div className="flex flex-col gap-block px-2 pb-2">
          {hasAuto && seconds.length > 0 ? (
            <Toggle
              variant="outline"
              className="self-start"
              pressed={isAuto}
              onPressedChange={(pressed) =>
                field.onChange(pressed ? AUTO : seconds[0])
              }
            >
              {format(AUTO)}
            </Toggle>
          ) : null}
          {seconds.length > 0 ? (
            <>
              <output className="text-center text-title-3 font-semibold tabular-nums">
                {text}
              </output>
              <Slider
                aria-label={label}
                min={0}
                max={Math.max(1, seconds.length - 1)}
                step={1}
                value={index}
                disabled={disabled || seconds.length === 1}
                formatValue={(position) =>
                  format(isAuto ? AUTO : (seconds[position] ?? AUTO))
                }
                onValueChange={(position) => {
                  const next = seconds[Number(position)];
                  if (next !== undefined) field.onChange(next);
                }}
              />
              <div
                aria-hidden="true"
                className="flex justify-between text-caption text-muted-foreground tabular-nums"
              >
                <span>{format(seconds[0])}</span>
                <span>{format(seconds[seconds.length - 1])}</span>
              </div>
            </>
          ) : null}
        </div>
      )}
    </StudioPicker>
  );
}
