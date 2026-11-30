import type { ReactNode } from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { CheckIcon, CircleNotchIcon } from "@phosphor-icons/react";
import { Checkbox } from "@perpix/ui/components/checkbox";
import type { SelectOption } from "@perpix/ui/hooks/use-select";
import { cn } from "@perpix/ui/lib/utils";

interface SelectFieldOptionsProps<TValue extends string> {
  options: SelectOption<TValue>[];
  multiple: boolean;
  selectAll: boolean;
  selectAllLabel?: string;
  allSelected: boolean;
  someSelected: boolean;
  hasEnabledOptions: boolean;
  onToggleSelectAll: () => void;
  selectedValues: TValue[];
  loading: boolean;
  loadingText?: ReactNode;
  emptyText?: ReactNode;
}

export function SelectFieldOptions<TValue extends string>({
  options,
  multiple,
  selectAll,
  selectAllLabel,
  allSelected,
  someSelected,
  hasEnabledOptions,
  onToggleSelectAll,
  selectedValues,
  loading,
  loadingText,
  emptyText,
}: SelectFieldOptionsProps<TValue>) {
  return (
    <div
      data-slot="select-field-options"
      className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain thin-scrollbar p-1.5"
    >
      {multiple && selectAll && hasEnabledOptions ? (
        <button
          type="button"
          data-slot="select-field-select-all"
          onClick={onToggleSelectAll}
          className="focus-ring mb-1 flex min-h-9 w-full cursor-default items-center gap-2.5 rounded-control border-b border-foreground/10 px-3 pb-2 text-start text-subhead font-medium text-foreground transition-colors hover:bg-primary/10 pointer-coarse:min-h-11"
        >
          <Checkbox
            checked={allSelected}
            indeterminate={someSelected}
            tabIndex={-1}
            aria-hidden="true"
            haptic={false}
          />
          <span className="truncate">{selectAllLabel}</span>
        </button>
      ) : null}

      {loading ? (
        <div
          data-slot="select-field-loading"
          className="flex items-center justify-center gap-2 px-3 py-6 text-footnote text-muted-foreground"
        >
          <CircleNotchIcon
            className="size-4 animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
          {loadingText ? <span>{loadingText}</span> : null}
        </div>
      ) : options.length === 0 ? (
        <div
          data-slot="select-field-empty"
          className="px-3 py-6 text-center text-footnote text-muted-foreground"
        >
          {emptyText}
        </div>
      ) : (
        <ComboboxPrimitive.List className="flex flex-col gap-0.5">
          {options.map((option) => {
            const isSelected = selectedValues.includes(option.value);
            return (
              <ComboboxPrimitive.Item
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                data-slot="select-field-option"
                className={cn(
                  "relative flex min-h-9 cursor-default items-center gap-2.5 rounded-control px-3 py-1.5 text-body text-foreground outline-none select-none transition-colors duration-(--duration-tap) data-highlighted:bg-primary/10 data-highlighted:text-primary data-disabled:pointer-events-none data-disabled:opacity-45 pointer-coarse:min-h-11 motion-reduce:transition-none forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText]",
                  !multiple && "pe-8",
                )}
              >
                {multiple ? (
                  <Checkbox
                    checked={isSelected}
                    disabled={option.disabled}
                    tabIndex={-1}
                    aria-hidden="true"
                    haptic={false}
                  />
                ) : null}

                {option.icon ? (
                  <span className="shrink-0 text-muted-foreground [&_svg]:size-4">
                    {option.icon}
                  </span>
                ) : null}

                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate">{option.label}</span>
                  {option.description ? (
                    <span className="truncate text-caption text-muted-foreground">
                      {option.description}
                    </span>
                  ) : null}
                </div>

                {!multiple ? (
                  <ComboboxPrimitive.ItemIndicator className="absolute end-2.5 flex items-center justify-center text-primary">
                    <CheckIcon className="size-4" aria-hidden="true" />
                  </ComboboxPrimitive.ItemIndicator>
                ) : null}
              </ComboboxPrimitive.Item>
            );
          })}
        </ComboboxPrimitive.List>
      )}
    </div>
  );
}
