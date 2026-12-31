import { useId, useRef, type ComponentProps, type ReactNode } from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { ChevronDownIcon, CheckIcon } from "@animateicons/react/lucide";
import { cva, type VariantProps } from "class-variance-authority";
import { SelectFieldDropdown } from "@perpix/ui/components/_select/select-field-dropdown";
import { SelectFieldOptions } from "@perpix/ui/components/_select/select-field-options";
import { SelectFieldSearch } from "@perpix/ui/components/_select/select-field-search";
import { SelectFieldTrigger } from "@perpix/ui/components/_select/select-field-trigger";
import {
  useSelect,
  type SelectFieldValue,
  type SelectOption,
} from "@perpix/ui/hooks/use-select";
import { useSelectTypeahead } from "@perpix/ui/hooks/use-select-typeahead";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { withIconAnimation } from "@perpix/ui/lib/icon-animation";
import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { cn } from "@perpix/ui/lib/utils";

type SelectProps<
  Value = string,
  Multiple extends boolean | undefined = false,
> = SelectPrimitive.Root.Props<Value, Multiple> & {
  /** Whether to trigger tactile haptic vibration on selection change. Defaults to true. */
  haptic?: boolean;
};

function Select<Value = string, Multiple extends boolean | undefined = false>({
  haptic = true,
  onValueChange,
  ...props
}: SelectProps<Value, Multiple>) {
  return (
    <SelectPrimitive.Root
      data-slot="select"
      onValueChange={(value, event) => {
        if (haptic) triggerHaptic("selection");
        onValueChange?.(value, event);
      }}
      {...props}
    />
  );
}

const selectTriggerVariants = cva(
  "group/select-trigger flex h-9 w-full items-center justify-between gap-2 rounded-control border px-3 py-2 text-body text-foreground focus-ring transition-colors outline-none disabled:cursor-not-allowed disabled:opacity-55 forced-colors:border-[ButtonText] pointer-coarse:h-touch data-disabled:cursor-not-allowed data-disabled:opacity-55 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border-foreground/20 bg-card/80 shadow-raised hover-capable:hover:border-foreground/30",
        glass: "glass-flat border-glass-edge-light",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

type SelectTriggerProps = SelectPrimitive.Trigger.Props &
  VariantProps<typeof selectTriggerVariants> & {
    /** Visual error state. Sets destructive border and aria-invalid. */
    error?: boolean;
  };

function SelectTrigger({
  className,
  children,
  variant = "default",
  error = false,
  onMouseEnter,
  onMouseLeave,
  onPointerDown,
  onPointerCancel,
  "aria-invalid": ariaInvalid,
  ...props
}: SelectTriggerProps) {
  const resolvedVariant = variant ?? "default";

  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-variant={resolvedVariant}
      data-error={error ? "" : undefined}
      aria-invalid={ariaInvalid ?? (error ? true : undefined)}
      {...withIconAnimation(
        { onMouseEnter, onMouseLeave, onPointerDown, onPointerCancel },
        Boolean(props.disabled),
      )}
      className={cn(
        selectTriggerVariants({ variant: resolvedVariant }),
        error && "border-destructive bg-destructive/8",
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon className="ms-auto flex items-center">
        <ChevronDownIcon
          aria-hidden="true"
          className="text-muted-foreground transition-transform duration-(--duration-press) group-data-popup-open/select-trigger:rotate-180 motion-reduce:transition-none"
        />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

type SelectValueProps = SelectPrimitive.Value.Props;

function SelectValue({ className, ...props }: SelectValueProps) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("truncate text-start", className)}
      {...props}
    />
  );
}

type SelectContentProps = SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "collisionPadding"
  >;

function SelectContent({
  className,
  children,
  side = "bottom",
  align = "start",
  sideOffset = 6,
  alignOffset = 0,
  collisionPadding = 12,
  ...props
}: SelectContentProps) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        className="z-70"
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={cn(
            "relative isolate flex max-h-[min(20rem,var(--available-height,20rem))] max-w-[calc(100vw-1.5rem)] min-w-(--anchor-width) motion-pop flex-col overflow-hidden overscroll-contain rounded-card glass-thick p-1 focus-ring outline-none",
            className,
          )}
          {...props}
        >
          <ScrollArea
            className="flex min-h-0 flex-1 flex-col"
            viewportClassName="h-auto min-h-0 flex-1"
          >
            {children}
          </ScrollArea>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
}

type SelectItemProps = SelectPrimitive.Item.Props;

function SelectItem({
  className,
  children,
  onMouseEnter,
  onMouseLeave,
  onPointerDown,
  onPointerCancel,
  ...props
}: SelectItemProps) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      {...withIconAnimation(
        { onMouseEnter, onMouseLeave, onPointerDown, onPointerCancel },
        Boolean(props.disabled),
      )}
      className={cn(
        "relative flex min-h-9 w-full cursor-default items-center rounded-control ps-3 pe-8 text-body focus-ring transition-[background-color,color,transform] duration-(--duration-tap) outline-none select-none active:scale-[0.98] active:bg-primary/15 data-highlighted:bg-primary/10 data-highlighted:text-primary motion-reduce:transition-none forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText] pointer-coarse:min-h-touch data-selected:font-semibold data-disabled:pointer-events-none data-disabled:opacity-60",
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute end-2 flex items-center justify-center text-primary">
        <CheckIcon aria-hidden="true" className="size-4" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

type SelectGroupProps = SelectPrimitive.Group.Props;

function SelectGroup(props: SelectGroupProps) {
  return <SelectPrimitive.Group data-slot="select-group" {...props} />;
}

type SelectLabelProps = SelectPrimitive.GroupLabel.Props;

function SelectLabel({ className, ...props }: SelectLabelProps) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cn("px-2 py-1 text-footnote text-muted-foreground", className)}
      {...props}
    />
  );
}

type SelectSeparatorProps = SelectPrimitive.Separator.Props;

function SelectSeparator({ className, ...props }: SelectSeparatorProps) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("mx-2 my-1 h-px bg-foreground/12", className)}
      {...props}
    />
  );
}

type SelectEmptyProps = ComponentProps<"div">;

function SelectEmpty({ className, ...props }: SelectEmptyProps) {
  return (
    <div
      data-slot="select-empty"
      className={cn(
        "py-inset text-center text-footnote text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

type SelectFieldProps<
  TValue extends string = string,
  TMultiple extends boolean = false,
> = {
  /** Available options to render in the dropdown */
  options: SelectOption<TValue>[];
  /** Enables multi-select mode with chips and checkboxes */
  multiple?: TMultiple;
  /** Controlled value (`TValue | null` in single mode, `TValue[]` in multiple mode) */
  value?: SelectFieldValue<TValue, TMultiple>;
  /** Uncontrolled initial value */
  defaultValue?: SelectFieldValue<TValue, TMultiple>;
  /** Callback fired when selection changes */
  onValueChange?: (value: SelectFieldValue<TValue, TMultiple>) => void;
  /** Controlled open state */
  open?: boolean;
  /** Uncontrolled initial open state */
  defaultOpen?: boolean;
  /** Callback fired when open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Renders a search input inside the dropdown */
  searchable?: boolean;
  /** Controlled search query (disables client-side filtering for server search) */
  searchValue?: string;
  /** Callback fired when search query changes */
  onSearchChange?: (query: string) => void;
  /** Localized search input placeholder */
  searchPlaceholder?: string;
  /** Renders a clear-all button when a selection exists */
  clearable?: boolean;
  /** Localized `aria-label` for the clear-all and search-clear buttons */
  clearLabel?: string;
  /** Localized prefix for individual chip remove `aria-label`s */
  removeChipLabel?: string;
  /** Renders a "Select All" row in `multiple` mode */
  selectAll?: boolean;
  /** Localized label for the "Select All" row */
  selectAllLabel?: string;
  /** Placeholder shown when no option is selected */
  placeholder?: string;
  /** Localized accessible name of the field and its listbox (defaults to `placeholder`) */
  "aria-label"?: string;
  /** Id of a visible label that names the field and its listbox */
  "aria-labelledby"?: string;
  /** Localized empty state message when no options match */
  emptyText?: ReactNode;
  /** Shows loading state inside trigger and dropdown */
  loading?: boolean;
  /** Localized loading message inside dropdown */
  loadingText?: ReactNode;
  /** Disables interaction */
  disabled?: boolean;
  /** Visual error state */
  error?: boolean;
  /** Localized error message displayed below the field */
  errorText?: ReactNode;
  /** Localized helper message displayed below the field */
  helperText?: ReactNode;
  /** Trigger surface variant */
  variant?: VariantProps<typeof selectTriggerVariants>["variant"];
  /** Dropdown popup surface variant */
  popupVariant?: "glass" | "flat";
  /** Triggers selection haptic feedback (defaults to true) */
  haptic?: boolean;
  /** Class applied to the outer field wrapper */
  className?: string;
  /** Class applied to the trigger element */
  triggerClassName?: string;
  /** Class applied to the dropdown popup */
  dropdownClassName?: string;
};

/**
 * High-level data-driven select field supporting single & multiple selection,
 * search, clear-all, select-all, chips, loading, empty, and error states.
 */
function SelectField<
  TValue extends string = string,
  TMultiple extends boolean = false,
>({
  options,
  multiple = false as TMultiple,
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  searchable = false,
  searchValue,
  onSearchChange,
  searchPlaceholder,
  clearable = false,
  clearLabel,
  removeChipLabel,
  selectAll = false,
  selectAllLabel,
  placeholder,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  emptyText,
  loading = false,
  loadingText,
  disabled = false,
  error = false,
  errorText,
  helperText,
  variant = "default",
  popupVariant = "glass",
  haptic = true,
  className,
  triggerClassName,
  dropdownClassName,
}: SelectFieldProps<TValue, TMultiple>) {
  const {
    currentValue,
    selectedValues,
    selectedOptions,
    filteredOptions,
    isOpen,
    setOpen,
    searchQuery,
    setSearchQuery,
    allSelected,
    someSelected,
    hasEnabledFilteredOptions,
    handleComboboxChange,
    toggleSelectAll,
    clearAll,
    removeValue,
  } = useSelect({
    options,
    multiple,
    value,
    defaultValue,
    onValueChange,
    open,
    defaultOpen,
    onOpenChange,
    searchable,
    searchValue,
    onSearchChange,
    disabled,
    haptic,
  });

  const anchorRef = useRef<HTMLDivElement>(null);
  const handleTypeahead = useSelectTypeahead<TValue>({
    options,
    enabled: !searchable && !disabled,
    multiple: Boolean(multiple),
    isOpen,
    selectedValue: selectedValues[0],
    onSelect: (next) => handleComboboxChange(next),
  });
  const messageId = useId();
  const hasMessage = Boolean(errorText || helperText);
  const resolvedVariant = variant ?? "default";
  const resolvedPopupVariant = popupVariant ?? "glass";

  return (
    <div
      data-slot="select-field"
      data-multiple={multiple ? "true" : undefined}
      onKeyDown={handleTypeahead}
      className={cn("flex w-full flex-col gap-1", className)}
    >
      <ComboboxPrimitive.Root
        multiple={multiple}
        disabled={disabled}
        open={isOpen}
        onOpenChange={setOpen}
        inputValue={searchable ? searchQuery : undefined}
        onInputValueChange={searchable ? setSearchQuery : undefined}
        filter={null}
        // What is on screen, so arrow keys do not walk over options the search has hidden.
        filteredItems={filteredOptions.map((opt) => opt.value)}
        itemToStringLabel={(val) =>
          options.find((opt) => opt.value === val)?.label ?? String(val ?? "")
        }
        value={currentValue}
        onValueChange={(nextVal) =>
          handleComboboxChange(nextVal as TValue | TValue[] | null)
        }
        items={options.map((opt) => opt.value)}
      >
        <SelectFieldTrigger
          anchorRef={anchorRef}
          multiple={Boolean(multiple)}
          selectedOptions={selectedOptions}
          placeholder={placeholder}
          ariaLabel={ariaLabel}
          ariaLabelledBy={ariaLabelledBy}
          clearable={clearable}
          clearLabel={clearLabel}
          removeChipLabel={removeChipLabel}
          loading={loading}
          disabled={disabled}
          error={error || Boolean(errorText)}
          describedBy={hasMessage ? messageId : undefined}
          isOpen={isOpen}
          onClear={clearAll}
          onRemoveValue={removeValue}
          className={triggerClassName}
          triggerVariantClass={selectTriggerVariants({
            variant: resolvedVariant,
          })}
        />

        <SelectFieldDropdown
          anchorRef={anchorRef}
          variant={resolvedPopupVariant}
          className={dropdownClassName}
        >
          {searchable ? (
            <SelectFieldSearch
              value={searchQuery}
              onClear={() => setSearchQuery("")}
              placeholder={searchPlaceholder}
              clearLabel={clearLabel}
            />
          ) : (
            // Base UI drives arrow keys, Home/End and Enter from the input, so keep a hidden one.
            // Read-only also stops phones from opening the virtual keyboard.
            <ComboboxPrimitive.Input
              readOnly
              aria-label={ariaLabel ?? placeholder}
              aria-labelledby={ariaLabelledBy}
              className="sr-only"
            />
          )}

          <SelectFieldOptions
            options={filteredOptions}
            multiple={Boolean(multiple)}
            ariaLabel={ariaLabel ?? placeholder}
            ariaLabelledBy={ariaLabelledBy}
            selectAll={selectAll}
            selectAllLabel={selectAllLabel}
            allSelected={allSelected}
            someSelected={someSelected}
            hasEnabledOptions={hasEnabledFilteredOptions}
            onToggleSelectAll={toggleSelectAll}
            selectedValues={selectedValues}
            loading={loading}
            loadingText={loadingText}
            emptyText={emptyText}
          />
        </SelectFieldDropdown>
      </ComboboxPrimitive.Root>

      {errorText ? (
        <p
          id={messageId}
          role="alert"
          data-slot="select-field-error"
          className="m-0 text-footnote text-destructive"
        >
          {errorText}
        </p>
      ) : helperText ? (
        <p
          id={messageId}
          data-slot="select-field-helper"
          className="m-0 text-footnote text-muted-foreground"
        >
          {helperText}
        </p>
      ) : null}
    </div>
  );
}

export {
  Select,
  SelectContent,
  SelectEmpty,
  SelectField,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  selectTriggerVariants,
  useSelect,
  type SelectContentProps,
  type SelectEmptyProps,
  type SelectFieldProps,
  type SelectFieldValue,
  type SelectGroupProps,
  type SelectItemProps,
  type SelectLabelProps,
  type SelectOption,
  type SelectProps,
  type SelectSeparatorProps,
  type SelectTriggerProps,
  type SelectValueProps,
};
