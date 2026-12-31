import { useRef, type RefObject } from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import {
  ChevronDownIcon,
  LoaderCircleIcon,
  XIcon,
} from "@animateicons/react/lucide";
import { Chip } from "@perpix/ui/components/chip";
import type { SelectOption } from "@perpix/ui/hooks/use-select";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";

interface SelectFieldTriggerProps<TValue extends string> {
  anchorRef: RefObject<HTMLDivElement | null>;
  multiple: boolean;
  selectedOptions: SelectOption<TValue>[];
  placeholder?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  clearable: boolean;
  clearLabel?: string;
  removeChipLabel?: string;
  loading: boolean;
  disabled: boolean;
  error: boolean;
  /** The id of the error or helper text under the field. */
  describedBy?: string;
  isOpen: boolean;
  onClear: () => void;
  onRemoveValue: (value: TValue) => void;
  className?: string;
  triggerVariantClass: string;
}

export function SelectFieldTrigger<TValue extends string>({
  anchorRef,
  multiple,
  selectedOptions,
  placeholder,
  ariaLabel,
  ariaLabelledBy,
  clearable,
  clearLabel,
  removeChipLabel,
  loading,
  disabled,
  error,
  describedBy,
  isOpen,
  onClear,
  onRemoveValue,
  className,
  triggerVariantClass,
}: SelectFieldTriggerProps<TValue>) {
  const triggerBtnRef = useRef<HTMLButtonElement>(null);
  const hasSelection = selectedOptions.length > 0;
  // A combobox takes no name from its content, so fall back to the placeholder.
  const name = ariaLabel ?? (ariaLabelledBy ? undefined : placeholder);
  // The pressed button (and in multiple mode the whole layout) unmounts, so focus the trigger again.
  const focusTrigger = () =>
    requestAnimationFrame(() => triggerBtnRef.current?.focus());

  return (
    <div
      ref={anchorRef}
      data-slot="select-field-trigger"
      data-open={isOpen ? "true" : undefined}
      data-error={error ? "true" : undefined}
      data-disabled={disabled ? "true" : undefined}
      onClick={(event) => {
        if (disabled || !multiple || !hasSelection) return;
        const target = event.target as HTMLElement;
        if (target.closest("button")) return;
        triggerBtnRef.current?.click();
      }}
      className={cn(
        triggerVariantClass,
        "h-auto min-h-9 cursor-pointer items-center justify-between gap-2 px-3 py-0 has-focus-visible:border-primary has-focus-visible:ring-2 has-focus-visible:ring-primary/30 data-[open=true]:border-primary/60",
        // Chips need breathing room; a single value fills the frame so the whole height is clickable.
        multiple && hasSelection && "py-1",
        error && "border-destructive bg-destructive/8",
        disabled && "pointer-events-none opacity-55",
        className,
      )}
    >
      {multiple && hasSelection ? (
        <>
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
            {selectedOptions.map((opt) => (
              <Chip
                key={opt.value}
                size="sm"
                variant="solid"
                disabled={disabled}
                deletable
                deleteLabel={
                  removeChipLabel
                    ? `${removeChipLabel} ${opt.label}`
                    : opt.label
                }
                onDelete={() => {
                  onRemoveValue(opt.value);
                  if (selectedOptions.length === 1) focusTrigger();
                }}
                icon={opt.icon}
              >
                {opt.label}
              </Chip>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {loading ? (
              <LoaderCircleIcon
                className="size-4 shrink-0 animate-spin text-muted-foreground motion-reduce:animate-none"
                aria-hidden="true"
              />
            ) : null}

            {clearable && !disabled ? (
              <button
                type="button"
                data-slot="select-field-clear"
                aria-label={clearLabel}
                onClick={(event) => {
                  event.stopPropagation();
                  onClear();
                  focusTrigger();
                }}
                {...iconAnimationProps(disabled)}
                className="relative flex size-6 shrink-0 pressable items-center justify-center rounded-control text-muted-foreground focus-ring transition-colors pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-touch pointer-coarse:before:min-w-touch hover-capable:hover:bg-foreground/10 hover-capable:hover:text-foreground"
              >
                <XIcon className="size-4" aria-hidden="true" />
              </button>
            ) : null}

            <ComboboxPrimitive.Trigger
              ref={triggerBtnRef}
              disabled={disabled}
              aria-label={name}
              aria-labelledby={ariaLabelledBy}
              aria-invalid={error ? true : undefined}
              aria-describedby={describedBy}
              {...iconAnimationProps(disabled)}
              className="relative flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-control text-muted-foreground outline-none pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-touch pointer-coarse:before:min-w-touch hover-capable:hover:text-foreground"
            >
              <ChevronDownIcon
                className={cn(
                  "size-4 shrink-0 transition-transform duration-(--duration-press) motion-reduce:transition-none",
                  isOpen && "rotate-180",
                )}
                aria-hidden="true"
              />
            </ComboboxPrimitive.Trigger>
          </div>
        </>
      ) : (
        <>
          <ComboboxPrimitive.Trigger
            ref={triggerBtnRef}
            disabled={disabled}
            aria-label={name}
            aria-labelledby={ariaLabelledBy}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            {...iconAnimationProps(disabled)}
            className="flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 self-stretch bg-transparent py-1 text-start text-body outline-none"
          >
            {hasSelection ? (
              <span className="flex min-w-0 items-center gap-2 truncate text-foreground">
                {selectedOptions[0]?.icon}
                <span className="truncate">{selectedOptions[0]?.label}</span>
              </span>
            ) : (
              <span className="truncate text-muted-foreground">
                {placeholder}
              </span>
            )}
            {!clearable || !hasSelection ? (
              <ChevronDownIcon
                className={cn(
                  "size-4 shrink-0 text-muted-foreground transition-transform duration-(--duration-press) motion-reduce:transition-none",
                  isOpen && "rotate-180",
                )}
                aria-hidden="true"
              />
            ) : null}
          </ComboboxPrimitive.Trigger>

          {loading ? (
            <LoaderCircleIcon
              className="size-4 shrink-0 animate-spin text-muted-foreground motion-reduce:animate-none"
              aria-hidden="true"
            />
          ) : null}

          {clearable && hasSelection && !disabled ? (
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                data-slot="select-field-clear"
                aria-label={clearLabel}
                onClick={(event) => {
                  event.stopPropagation();
                  onClear();
                  focusTrigger();
                }}
                {...iconAnimationProps(disabled)}
                className="relative flex size-6 shrink-0 pressable items-center justify-center rounded-control text-muted-foreground focus-ring transition-colors pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-touch pointer-coarse:before:min-w-touch hover-capable:hover:bg-foreground/10 hover-capable:hover:text-foreground"
              >
                <XIcon className="size-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                onClick={() => triggerBtnRef.current?.click()}
                {...iconAnimationProps(disabled)}
                className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-control text-muted-foreground focus-ring outline-none hover-capable:hover:text-foreground"
              >
                <ChevronDownIcon
                  className={cn(
                    "size-4 shrink-0 transition-transform duration-(--duration-press) motion-reduce:transition-none",
                    isOpen && "rotate-180",
                  )}
                  aria-hidden="true"
                />
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
