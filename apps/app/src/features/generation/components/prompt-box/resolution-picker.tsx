import { useState } from "react";
import { ScrollArea } from "@perpix/ui/components/scroll-area";
import {
  CheckIcon,
  ChevronDownIcon,
  GemIcon,
} from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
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
            <Popover open={open} onOpenChange={setOpen}>
              <FormControl>
                <PopoverTrigger
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      role="combobox"
                      aria-expanded={open}
                      disabled={disabled}
                      className="h-touch min-w-24 gap-2 rounded-xl bg-muted/40 px-3"
                    />
                  }
                >
                  <GemIcon
                    aria-hidden="true"
                    className="size-4 text-muted-foreground"
                  />
                  <bdi dir="ltr" className="font-semibold">
                    {value}
                  </bdi>
                  <ChevronDownIcon
                    aria-hidden="true"
                    className="ms-auto size-4 text-muted-foreground"
                  />
                </PopoverTrigger>
              </FormControl>
              <PopoverContent
                side="top"
                align="center"
                sideOffset={10}
                className="w-[min(300px,calc(100vw-2rem))] rounded-2xl border border-border p-3 shadow-2xl"
              >
                <p className="px-1 pb-3 text-sm font-semibold">{label}</p>
                <ScrollArea
                  className="max-h-[min(480px,calc(100dvh-10rem))]"
                  viewportClassName="max-h-[inherit]"
                >
                  <div className="flex flex-col gap-1">
                    {options.map((option) => {
                      const optionValue = String(option);
                      const selected = optionValue === value;
                      return (
                        <button
                          key={optionValue}
                          type="button"
                          aria-pressed={selected}
                          {...iconAnimationProps()}
                          className="flex min-h-15 items-center gap-3 rounded-xl px-3 text-start outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring data-[selected=true]:bg-muted"
                          data-selected={selected}
                          onClick={() => {
                            field.onChange(option);
                            setOpen(false);
                          }}
                        >
                          <span className="min-w-0 flex-1">
                            <bdi dir="ltr" className="block font-semibold">
                              {optionValue}
                            </bdi>
                            <span className="block text-xs leading-5 text-muted-foreground">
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
