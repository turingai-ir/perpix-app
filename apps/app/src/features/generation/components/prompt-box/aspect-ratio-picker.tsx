import { useState } from "react";
import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { CheckIcon, ChevronDownIcon } from "@animateicons/react/lucide";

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
                  <RatioShape ratio={value} />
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
                collisionPadding={8}
                className="max-h-(--available-height) w-[min(220px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border p-3 shadow-2xl"
              >
                <p className="shrink-0 px-1 pb-3 text-sm font-semibold">
                  {label}
                </p>
                <ScrollArea
                  className="max-h-120 min-h-0"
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
                          className="flex min-h-14 items-center gap-3 rounded-xl px-3 text-start outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring data-[selected=true]:bg-muted"
                          data-selected={selected || undefined}
                          onClick={() => {
                            field.onChange(option);
                            setOpen(false);
                          }}
                        >
                          <span className="grid size-8 shrink-0 place-items-center text-muted-foreground">
                            <RatioShape ratio={optionValue} large />
                          </span>
                          <bdi dir="ltr" className="font-medium">
                            {optionValue}
                          </bdi>
                          {selected && (
                            <CheckIcon
                              aria-hidden="true"
                              className="ms-auto size-4 text-primary"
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
