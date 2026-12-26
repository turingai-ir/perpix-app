import { Button } from "@perpix/ui/components/button";
import {
  CheckIcon,
  ChevronDownIcon,
  MonitorPlayIcon,
  XIcon,
} from "@animateicons/react/lucide";
import { useState } from "react";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/ui/form";
import {
  ResponsivePicker,
  ResponsivePickerBody,
  ResponsivePickerClose,
  ResponsivePickerContent,
  ResponsivePickerHeader,
  ResponsivePickerTitle,
  ResponsivePickerTrigger,
} from "@perpix/ui/components/responsive-picker";
import { useAppTranslate } from "@/shared/hooks";
import {
  DynamicPromptConfigField,
  type DynamicConfigForm,
} from "@/features/dynamic-config";
import { APP_I18_KEYS } from "@/shared/i18n";

type FormatField = "aspect_ratio" | "resolution";

function RatioGlyph({ value }: { value: string }) {
  const match = /^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/.exec(value);
  const ratio = match ? Number(match[1]) / Number(match[2]) : 1;
  return (
    <span
      className="inline-flex h-5 w-6 flex-none items-center justify-center"
      aria-hidden="true"
    >
      <span
        className="block h-4 max-w-6 min-w-2 rounded-xs border-2 border-primary bg-primary/13"
        style={{ aspectRatio: String(Math.min(2.1, Math.max(0.48, ratio))) }}
      />
    </span>
  );
}

export function VideoFormatControl({
  disabled,
  dynamicForm,
  fieldName,
}: {
  disabled: boolean;
  dynamicForm: DynamicConfigForm;
  fieldName: FormatField;
}) {
  const { t } = useAppTranslate();
  const [open, setOpen] = useState(false);
  const meta = dynamicForm.getFieldMeta(fieldName);
  const options = meta?.options?.filter(
    (value): value is string => typeof value === "string",
  );

  if (!meta || !options?.length || options.length !== meta.options?.length) {
    return (
      <DynamicPromptConfigField
        dynamicForm={dynamicForm}
        fieldName={fieldName}
        disabled={disabled}
        layout="stacked"
      />
    );
  }

  const label = t(`common.dynamicConfig.fields.${fieldName}`, {
    ns: APP_I18_KEYS.RESOURCES.MAIN,
    defaultValue: meta.title ?? fieldName,
  });
  const optionLabel = (value: string) =>
    t(`common.dynamicConfig.optionLabels.${fieldName}.${value}`, {
      ns: APP_I18_KEYS.RESOURCES.MAIN,
      defaultValue: meta.optionLabels?.[value] ?? value,
    });
  const icon = (value: string) =>
    fieldName === "aspect_ratio" ? (
      <RatioGlyph value={value} />
    ) : (
      <MonitorPlayIcon size={18} aria-hidden="true" />
    );

  return (
    <FormField
      control={dynamicForm.control}
      name={fieldName}
      render={({ field }) => {
        const value =
          typeof field.value === "string"
            ? field.value
            : String(meta.defaultValue ?? options[0]);
        return (
          <FormItem className="grid content-start gap-2">
            <FormLabel className="text-footnote font-semibold text-muted-foreground">
              {label}
            </FormLabel>
            <ResponsivePicker open={open && !disabled} onOpenChange={setOpen}>
              <FormControl>
                <ResponsivePickerTrigger
                  render={
                    <Button
                      ref={field.ref}
                      type="button"
                      variant="outline"
                      disabled={disabled}
                      data-testid={`video-${fieldName}-control`}
                      className="h-touch min-h-touch w-full justify-start rounded-control px-3 py-1 text-start tabular-nums [&>span:nth-child(2)]:flex-1"
                      aria-label={`${label}: ${optionLabel(value)}`}
                      onBlur={field.onBlur}
                    />
                  }
                >
                  {icon(value)}
                  <span dir="ltr">{optionLabel(value)}</span>
                  <ChevronDownIcon className="size-4" aria-hidden="true" />
                </ResponsivePickerTrigger>
              </FormControl>
              <ResponsivePickerContent
                align="start"
                side="top"
                sideOffset={8}
                collisionPadding={16}
                className="flex flex-col gap-group overflow-hidden md:w-72"
              >
                <ResponsivePickerHeader className="flex-row items-center justify-between gap-group">
                  <ResponsivePickerTitle className="text-headline font-semibold">
                    {label}
                  </ResponsivePickerTitle>
                  <ResponsivePickerClose
                    render={<Button variant="plain" size="icon-sm" />}
                    aria-label={t("common.close")}
                  >
                    <XIcon aria-hidden="true" />
                  </ResponsivePickerClose>
                </ResponsivePickerHeader>
                <ResponsivePickerBody className="max-h-[min(20rem,55dvh)] overflow-y-auto overscroll-contain">
                  <div className="grid grid-cols-3 gap-2">
                    {options.map((option) => (
                      <Button
                        key={option}
                        type="button"
                        variant="outline"
                        className="relative h-auto min-h-16 flex-col gap-1 rounded-control px-1 py-2 text-footnote tabular-nums pointer-coarse:h-auto"
                        data-selected={option === value}
                        aria-pressed={option === value}
                        onClick={() => {
                          field.onChange(option);
                          setOpen(false);
                        }}
                      >
                        {icon(option)}
                        <span dir="ltr">{optionLabel(option)}</span>
                        {option === value && (
                          <CheckIcon
                            className="absolute end-1 top-1 size-4"
                            aria-hidden="true"
                          />
                        )}
                      </Button>
                    ))}
                  </div>
                </ResponsivePickerBody>
              </ResponsivePickerContent>
            </ResponsivePicker>
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
}
