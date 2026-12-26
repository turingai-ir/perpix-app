import { useState } from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  GemIcon,
  XIcon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import {
  ResponsivePicker,
  ResponsivePickerBody,
  ResponsivePickerClose,
  ResponsivePickerContent,
  ResponsivePickerDescription,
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

function resolutionHint(
  value: string,
  t: ReturnType<typeof useAppTranslate>["t"],
) {
  const numeric = Number.parseFloat(value.replace(/[^\d.]/g, ""));
  if (/k/i.test(value)) {
    if (numeric >= 4)
      return t("pages.generation.image.studio.resolution.maximum");
    if (numeric >= 2)
      return t("pages.generation.image.studio.resolution.balanced");
  } else if (numeric >= 3000)
    return t("pages.generation.image.studio.resolution.maximum");
  else if (numeric >= 1800)
    return t("pages.generation.image.studio.resolution.balanced");
  return t("pages.generation.image.studio.resolution.fast");
}

export function ResolutionPicker({
  dynamicForm,
  disabled,
}: {
  dynamicForm: DynamicConfigForm;
  disabled?: boolean;
}) {
  const { t } = useAppTranslate();
  const [open, setOpen] = useState(false);
  const options = dynamicForm.getFieldMeta("resolution")?.options ?? [];
  const label = t("pages.generation.image.studio.fields.resolution");
  if (!options.length) return null;
  return (
    <FormField
      control={dynamicForm.control}
      name="resolution"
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
                      className="h-touch min-w-24 gap-group rounded-control bg-muted/40 px-inset-sm"
                    />
                  }
                >
                  <GemIcon
                    aria-hidden="true"
                    className="size-4 text-muted-foreground"
                  />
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
                align="center"
                sideOffset={10}
                collisionPadding={8}
                className="flex flex-col gap-block md:w-72"
              >
                <ResponsivePickerHeader className="flex-row items-center justify-between gap-group">
                  <div className="min-w-0">
                    <ResponsivePickerTitle className="text-headline font-semibold">
                      {label}
                    </ResponsivePickerTitle>
                    <ResponsivePickerDescription className="sr-only">
                      {label}
                    </ResponsivePickerDescription>
                  </div>
                  <ResponsivePickerClose
                    render={<Button variant="plain" size="icon-sm" />}
                    aria-label={t("common.close")}
                  >
                    <XIcon aria-hidden="true" />
                  </ResponsivePickerClose>
                </ResponsivePickerHeader>
                <ResponsivePickerBody>
                  <div className="flex flex-col gap-group">
                    {options.map((option) => {
                      const optionValue = String(option);
                      const selected = optionValue === value;
                      return (
                        <button
                          key={optionValue}
                          type="button"
                          aria-pressed={selected}
                          data-selected={selected || undefined}
                          {...iconAnimationProps()}
                          className={cn(
                            "flex min-h-touch items-center gap-3 rounded-control border px-inset-sm py-2 text-start pressable focus-ring outline-none transition-colors duration-150 motion-reduce:transition-none",
                            selected
                              ? "selected-state"
                              : "border-border glass-flat text-foreground hover:bg-muted/50",
                          )}
                          onClick={() => {
                            field.onChange(option);
                            setOpen(false);
                          }}
                        >
                          <span className="min-w-0 flex-1">
                            <bdi
                              dir="ltr"
                              className="block text-headline font-semibold tabular-nums"
                            >
                              {optionValue}
                            </bdi>
                            <span className="block text-footnote text-muted-foreground">
                              {resolutionHint(optionValue, t)}
                            </span>
                          </span>
                          {selected && (
                            <CheckIcon
                              aria-hidden="true"
                              className="size-4 shrink-0 text-primary"
                            />
                          )}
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
