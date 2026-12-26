import { useState } from "react";
import { CheckIcon, ChevronDownIcon, XIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import {
  ResponsivePicker,
  ResponsivePickerBody,
  ResponsivePickerClose,
  ResponsivePickerContent,
  ResponsivePickerHeader,
  ResponsivePickerTitle,
  ResponsivePickerTrigger,
} from "@perpix/ui/components/responsive-picker";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/shared/ui/form";
import { useAppTranslate } from "@/shared/hooks";
import type { DynamicConfigForm } from "../../../dynamic-config";

const RATIO_HINTS: Record<string, string> = {
  "9:16": "ریلز / استوری",
  "4:5": "پست اینستا",
  "1:1": "مربع / فروشگاه",
  "16:9": "یوتیوب / افقی",
};

function RatioShape({
  ratio,
  large = false,
}: {
  ratio: string;
  large?: boolean;
}) {
  const [widthValue, heightValue] = ratio.split(":").map(Number);
  const width = Number.isFinite(widthValue) ? widthValue : 1;
  const height = Number.isFinite(heightValue) ? heightValue : 1;
  const maxSize = large ? 28 : 18;
  const scale = maxSize / Math.max(width, height);
  return (
    <span
      aria-hidden="true"
      className="inline-block shrink-0 rounded-md border-2 border-current"
      style={{
        width: Math.max(8, Math.round(width * scale)),
        height: Math.max(8, Math.round(height * scale)),
      }}
    />
  );
}

export function AspectRatioPicker({
  dynamicForm,
  disabled,
}: {
  dynamicForm: DynamicConfigForm;
  disabled?: boolean;
}) {
  const { t } = useAppTranslate();
  const [open, setOpen] = useState(false);
  const options = dynamicForm.getFieldMeta("aspect_ratio")?.options ?? [];
  const label = t("pages.generation.image.studio.fields.aspect_ratio");
  if (!options.length) return null;
  return (
    <FormField
      control={dynamicForm.control}
      name="aspect_ratio"
      render={({ field }) => {
        const value = String(field.value ?? options[0]);
        return (
          <FormItem>
            <FormLabel className="sr-only">{label}</FormLabel>
            <ResponsivePicker open={open} onOpenChange={setOpen}>
              <FormControl>
                <ResponsivePickerTrigger
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      disabled={disabled}
                      className="h-touch w-full min-w-0 gap-group rounded-control bg-muted/40 px-inset-sm md:w-auto md:min-w-24"
                    />
                  }
                >
                  <RatioShape ratio={value} />
                  <bdi dir="ltr" className="font-semibold tabular-nums">
                    {value}
                  </bdi>
                  <ChevronDownIcon
                    aria-hidden="true"
                    className="ms-auto size-4 text-muted-foreground"
                  />
                </ResponsivePickerTrigger>
              </FormControl>
              <ResponsivePickerContent
                side="top"
                align="start"
                sideOffset={10}
                collisionPadding={12}
                className="flex flex-col gap-block overflow-hidden md:w-80"
              >
                <ResponsivePickerHeader className="flex-row items-center justify-between gap-group">
                  <div className="min-w-0">
                    <ResponsivePickerTitle className="text-headline font-semibold">
                      {label}
                    </ResponsivePickerTitle>
                  </div>
                  <ResponsivePickerClose
                    render={<Button variant="plain" size="icon-sm" />}
                    aria-label={t("common.close")}
                  >
                    <XIcon aria-hidden="true" />
                  </ResponsivePickerClose>
                </ResponsivePickerHeader>
                <ResponsivePickerBody className="max-h-[min(24rem,56dvh)] overflow-y-auto overscroll-contain">
                  <div
                    className={cn(
                      "grid gap-group",
                      options.length > 6 ? "grid-cols-3" : "grid-cols-2",
                    )}
                  >
                    {options.map((option) => {
                      const optionValue = String(option);
                      const selected = optionValue === value;
                      const hint = RATIO_HINTS[optionValue];
                      return (
                        <button
                          key={optionValue}
                          type="button"
                          aria-pressed={selected}
                          data-selected={selected || undefined}
                          {...iconAnimationProps()}
                          className={cn(
                            "relative flex min-h-touch flex-col items-center justify-center gap-group rounded-control border p-inset-sm text-center pressable focus-ring outline-none transition-colors duration-150 motion-reduce:transition-none",
                            selected
                              ? "selected-state"
                              : "border-border glass-flat text-foreground hover:bg-muted/50",
                          )}
                          onClick={() => {
                            field.onChange(option);
                            setOpen(false);
                          }}
                        >
                          {selected && (
                            <CheckIcon
                              aria-hidden="true"
                              className="absolute end-2 top-2 size-4 text-primary"
                            />
                          )}
                          <span className="grid size-8 shrink-0 place-items-center text-current">
                            <RatioShape ratio={optionValue} large />
                          </span>
                          <span className="flex flex-col items-center gap-1">
                            <bdi
                              dir="ltr"
                              className="text-headline leading-tight font-semibold tabular-nums"
                            >
                              {optionValue}
                            </bdi>
                            {hint ? (
                              <span className="text-caption text-muted-foreground">
                                {hint}
                              </span>
                            ) : null}
                          </span>
                        </button>
                      );
                    })}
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
