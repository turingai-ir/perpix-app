import { Button } from "@perpix/ui/components/button";
import {
  CheckIcon,
  ChevronDownIcon,
  MonitorPlayIcon,
} from "@animateicons/react/lucide";
import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { useState } from "react";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/ui/form";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@perpix/ui/components/popover";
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
      className="inline-flex h-5.5 w-6.5 flex-none items-center justify-center"
      aria-hidden="true"
    >
      <span
        className="block h-[15px] max-w-[25px] min-w-2 rounded-xs border-[1.5px] border-primary bg-primary/13"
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
          <FormItem className="grid content-start gap-1.5">
            <FormLabel className="text-xs font-semibold text-muted-foreground">
              {label}
            </FormLabel>
            <Popover open={open && !disabled} onOpenChange={setOpen}>
              <FormControl>
                <PopoverTrigger
                  render={
                    <Button
                      ref={field.ref}
                      type="button"
                      variant="outline"
                      disabled={disabled}
                      data-testid={`video-${fieldName}-control`}
                      className="h-auto min-h-touch w-full justify-start px-3 py-1 text-start tabular-nums [&>span:nth-child(2)]:flex-1"
                      aria-label={`${label}: ${optionLabel(value)}`}
                      onBlur={field.onBlur}
                    />
                  }
                >
                  {icon(value)}
                  <span dir="ltr">{optionLabel(value)}</span>
                  <ChevronDownIcon size={15} aria-hidden="true" />
                </PopoverTrigger>
              </FormControl>
              <PopoverContent
                align="start"
                side="top"
                className="w-[min(300px,calc(100vw-32px))] p-inset-sm"
              >
                <div className="px-0.5 pt-0.5 pb-2 text-xs font-bold text-muted-foreground">
                  {label}
                </div>
                <ScrollArea
                  className="max-h-65"
                  viewportClassName="max-h-[inherit]"
                >
                  <div className="grid grid-cols-3 gap-1.5">
                    {options.map((option) => (
                      <Button
                        key={option}
                        type="button"
                        variant={option === value ? "tinted" : "outline"}
                        className="h-auto min-h-16 flex-col gap-1 px-1 py-2 text-footnote tabular-nums pointer-coarse:h-auto"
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
                            className="absolute end-1 top-1"
                            aria-hidden="true"
                          />
                        )}
                      </Button>
                    ))}
                  </div>
                </ScrollArea>
              </PopoverContent>
            </Popover>
            <FormMessage />
          </FormItem>
        );
      }}
    />
  );
}
