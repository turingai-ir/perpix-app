import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { CheckIcon, LoaderCircleIcon, XIcon } from "@animateicons/react/lucide";
import { cva, type VariantProps } from "class-variance-authority";
import { useDragScroll } from "@perpix/ui/hooks/use-drag-scroll";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";

type ChipGroupType = "single" | "multiple";
type ChipGroupValue = string | string[];

interface ChipGroupContextValue {
  type: ChipGroupType;
  selectedValues: string[];
  toggleValue: (value: string) => void;
  disabled: boolean;
  maxSelections?: number;
}

const ChipGroupContext = createContext<ChipGroupContextValue | null>(null);

function normalizeGroupValue(value?: ChipGroupValue): string[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

type ChipGroupProps = ComponentProps<"div"> & {
  /** Single-select or multi-select mode (defaults to `"multiple"`) */
  type?: ChipGroupType;
  /** Controlled selected chip value(s) */
  value?: ChipGroupValue;
  /** Uncontrolled initial selected chip value(s) */
  defaultValue?: ChipGroupValue;
  /** Callback fired when selection changes */
  onValueChange?: (value: ChipGroupValue) => void;
  /** Maximum number of selected chips in `"multiple"` mode */
  maxSelections?: number;
  /** Enables horizontal momentum & drag scrolling on a single row */
  scrollable?: boolean;
  /** Disables all chips inside the group */
  disabled?: boolean;
};

/**
 * Container for grouping filter or tag `Chip`s with optional single/multi-selection,
 * selection limits, and horizontal drag-to-scroll support.
 */
function ChipGroup({
  className,
  type = "multiple",
  value: controlledValue,
  defaultValue,
  onValueChange,
  maxSelections,
  scrollable = false,
  disabled = false,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onClickCapture,
  ...props
}: ChipGroupProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { isDragging, containerProps } = useDragScroll(scrollRef);
  const [uncontrolledValue, setUncontrolledValue] = useState<string[]>(() =>
    normalizeGroupValue(defaultValue),
  );

  const selectedValues =
    controlledValue !== undefined
      ? normalizeGroupValue(controlledValue)
      : uncontrolledValue;

  const toggleValue = useCallback(
    (itemValue: string) => {
      if (disabled) return;
      const isSelected = selectedValues.includes(itemValue);
      let nextArray: string[];

      if (type === "single") {
        nextArray = isSelected ? [] : [itemValue];
      } else {
        if (
          !isSelected &&
          maxSelections !== undefined &&
          selectedValues.length >= maxSelections
        ) {
          return;
        }
        nextArray = isSelected
          ? selectedValues.filter((v) => v !== itemValue)
          : [...selectedValues, itemValue];
      }

      if (controlledValue === undefined) {
        setUncontrolledValue(nextArray);
      }
      onValueChange?.(type === "single" ? (nextArray[0] ?? "") : nextArray);
    },
    [
      controlledValue,
      disabled,
      maxSelections,
      onValueChange,
      selectedValues,
      type,
    ],
  );

  const contextValue = useMemo<ChipGroupContextValue>(
    () => ({
      type,
      selectedValues,
      toggleValue,
      disabled,
      maxSelections,
    }),
    [type, selectedValues, toggleValue, disabled, maxSelections],
  );

  return (
    <ChipGroupContext.Provider value={contextValue}>
      <div
        ref={scrollable ? scrollRef : undefined}
        data-slot="chip-group"
        data-type={type}
        data-scrollable={scrollable ? "true" : undefined}
        data-dragging={scrollable && isDragging ? "true" : undefined}
        role="group"
        className={cn(
          "flex items-center gap-group",
          scrollable
            ? "w-full max-w-full cursor-grab flex-nowrap overflow-x-auto overscroll-x-contain py-1 select-none active:cursor-grabbing"
            : "flex-wrap",
          className,
        )}
        onPointerDown={(event) => {
          if (scrollable) containerProps.onPointerDown(event);
          onPointerDown?.(event);
        }}
        onPointerMove={(event) => {
          if (scrollable) containerProps.onPointerMove(event);
          onPointerMove?.(event);
        }}
        onPointerUp={(event) => {
          if (scrollable) containerProps.onPointerUp(event);
          onPointerUp?.(event);
        }}
        onPointerCancel={(event) => {
          if (scrollable) containerProps.onPointerCancel(event);
          onPointerCancel?.(event);
        }}
        onClickCapture={(event) => {
          if (scrollable) containerProps.onClickCapture(event);
          onClickCapture?.(event);
        }}
        {...props}
      />
    </ChipGroupContext.Provider>
  );
}

const chipVariants = cva(
  "relative inline-flex shrink-0 items-center gap-1 align-middle font-medium whitespace-nowrap backdrop-filter-none! transition-[background-color,color,border-color,transform] duration-(--duration-tap) ease-(--ease-spring) select-none motion-reduce:transition-none forced-colors:border forced-colors:border-[ButtonText] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        glass: "text-foreground hover-capable:hover:brightness-105",
        flat: "text-foreground",
        solid: "bg-muted text-foreground hover-capable:hover:bg-muted/80",
        outline:
          "border border-border bg-transparent text-foreground hover-capable:hover:bg-foreground/6",
        tinted: "glass-tinted text-night-foreground",
        info: "border border-info/25 bg-info/12 text-info",
        success: "glass-tinted text-night-foreground glass-tint-success",
        warning: "border border-warning/25 bg-warning/15 text-warning",
        destructive:
          "glass-tinted text-night-foreground glass-tint-destructive",
      },
      selected: {
        true: "",
        false: "",
      },
      size: {
        sm: "h-7 px-2 text-caption pointer-coarse:min-h-touch pointer-coarse:px-3 [&_svg:not([class*='size-'])]:size-3",
        default:
          "h-8 px-3 text-footnote pointer-coarse:min-h-touch pointer-coarse:px-3",
        lg: "h-10 px-4 text-subhead pointer-coarse:min-h-touch",
      },
      shape: {
        pill: "rounded-full",
        rounded: "rounded-control",
      },
    },
    compoundVariants: [
      // The surface is chosen here, not in `variant`: `.glass-tinted` comes before `.glass` in the stylesheet, so a
      // chip wearing both would show plain glass. A selected chip swaps the surface instead of adding to it.
      { variant: "glass", selected: false, className: "glass" },
      { variant: "flat", selected: false, className: "glass-flat" },
      {
        variant: "glass",
        selected: true,
        className: "glass-tinted text-night-foreground",
      },
      {
        variant: "flat",
        selected: true,
        className: "glass-tinted text-night-foreground",
      },
      {
        variant: "solid",
        selected: true,
        className: "bg-primary text-primary-foreground hover-capable:hover:bg-primary/90",
      },
      {
        variant: "outline",
        selected: true,
        className: "border-primary/40 bg-primary/12 text-primary",
      },
      {
        variant: "info",
        selected: true,
        className: "bg-info/22",
      },
      {
        variant: "warning",
        selected: true,
        className: "bg-warning/25",
      },
    ],
    defaultVariants: {
      variant: "glass",
      selected: false,
      size: "default",
      shape: "rounded",
    },
  },
);

type ChipProps = Omit<useRender.ComponentProps<"button">, "value"> &
  VariantProps<typeof chipVariants> & {
    /** Identifier used when inside a `ChipGroup` */
    value?: string;
    /** Controlled selected state */
    selected?: boolean;
    /** Uncontrolled initial selected state */
    defaultSelected?: boolean;
    /** Callback fired when selected state toggles */
    onSelectedChange?: (selected: boolean) => void;
    /** Enables toggleable filter behavior even without `selected` prop */
    selectable?: boolean;
    /** Displays a check icon when selected (defaults to true) */
    showCheckIcon?: boolean;
    /** Leading icon slot */
    icon?: ReactNode;
    /** Trailing icon slot (for example, a dropdown caret) */
    endIcon?: ReactNode;
    /** Leading avatar slot */
    avatar?: ReactNode;
    /** Optional trailing numeric count (e.g. matching filter results) */
    count?: number;
    /** Locale used to format `count` (defaults to `"fa-IR"`) */
    locale?: string;
    /** Shows a loading spinner and sets `aria-busy` */
    loading?: boolean;
    /** Shows a delete button when true or when `onDelete` is provided */
    deletable?: boolean;
    /** Callback fired when the delete button is pressed */
    onDelete?: () => void;
    /** Localized `aria-label` for the delete button */
    deleteLabel?: string;
    /** Triggers selection haptic feedback on interaction (defaults to true) */
    haptic?: boolean;
  };

/**
 * Interactive chip for filters, selections, input tags, and compact actions.
 * Supports `ChipGroup` selection, `loading`, `count`, `deletable` tags, and React Router `render` prop.
 */
function Chip({
  className,
  variant = "glass",
  size = "default",
  shape = "rounded",
  value,
  selected: controlledSelected,
  defaultSelected = false,
  onSelectedChange,
  selectable = false,
  showCheckIcon = true,
  icon,
  endIcon,
  avatar,
  count,
  locale = "fa-IR",
  loading = false,
  deletable,
  onDelete,
  deleteLabel,
  disabled: chipDisabled = false,
  haptic = true,
  render,
  onClick,
  children,
  ...props
}: ChipProps) {
  const group = useContext(ChipGroupContext);
  const [uncontrolledSelected, setUncontrolledSelected] =
    useState(defaultSelected);

  const resolvedVariant = variant ?? "glass";

  const isGroupControlled = Boolean(group && value !== undefined);
  const isSelectable = Boolean(
    selectable ||
    controlledSelected !== undefined ||
    onSelectedChange !== undefined ||
    isGroupControlled,
  );

  const isSelected = isGroupControlled
    ? Boolean(value && group?.selectedValues.includes(value))
    : (controlledSelected ?? uncontrolledSelected);

  const limitReached = Boolean(
    isGroupControlled &&
    !isSelected &&
    group?.type === "multiple" &&
    group?.maxSelections !== undefined &&
    group.selectedValues.length >= group.maxSelections,
  );

  const isDisabled = Boolean(
    group?.disabled || chipDisabled || loading || limitReached,
  );
  const hasDelete = Boolean(deletable || onDelete);
  const isInteractive = Boolean(isSelectable || onClick || render);

  const handleToggleOrClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (isDisabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    if (haptic && (isInteractive || isSelectable)) {
      triggerHaptic("selection");
    }

    if (isGroupControlled && value !== undefined) {
      group?.toggleValue(value);
    } else if (isSelectable) {
      const next = !isSelected;
      if (controlledSelected === undefined) {
        setUncontrolledSelected(next);
      }
      onSelectedChange?.(next);
    }

    onClick?.(event);
  };

  const handleDelete = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (isDisabled) return;
    if (haptic) triggerHaptic("light");
    const button = event.currentTarget;
    const siblings = Array.from(
      button
        .closest('[data-slot="chip"]')
        ?.parentElement?.querySelectorAll<HTMLElement>(
          '[data-slot="chip-delete"]',
        ) ?? [],
    );
    const index = siblings.indexOf(button);
    const neighbour = siblings[index + 1] ?? siblings[index - 1];
    onDelete?.();
    // Once the chip is gone, move focus to the next one instead of dropping it on <body>.
    requestAnimationFrame(() => {
      if (!button.isConnected) neighbour?.focus();
    });
  };

  const leadingContent = loading ? (
    <LoaderCircleIcon
      className="animate-spin motion-reduce:animate-none"
      aria-hidden="true"
    />
  ) : isSelected && showCheckIcon ? (
    <CheckIcon aria-hidden="true" />
  ) : avatar ? (
    <span className="inline-flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-full">
      {avatar}
    </span>
  ) : (
    icon
  );

  const trailingCount =
    count !== undefined ? (
      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-control bg-foreground/10 px-1 text-caption tabular-nums opacity-85">
        {count.toLocaleString(locale)}
      </span>
    ) : null;

  // Called before the delete-layout early return so hooks run in the same order on every render.
  const rendered = useRender({
    defaultTagName: isInteractive ? "button" : "div",
    render,
    props: mergeProps<"button">(
      {
        type: isInteractive && !render ? "button" : undefined,
        "data-slot": "chip",
        "data-variant": resolvedVariant,
        "data-selected": isSelected ? "true" : undefined,
        "data-disabled": isDisabled ? "true" : undefined,
        "aria-pressed": isSelectable ? isSelected : undefined,
        "aria-disabled": isDisabled ? "true" : undefined,
        "aria-busy": loading ? "true" : undefined,
        disabled: isInteractive && !render ? isDisabled : undefined,
        onClick: isInteractive ? handleToggleOrClick : undefined,
        ...(isInteractive ? iconAnimationProps(isDisabled) : {}),
        className: cn(
          chipVariants({
            variant: resolvedVariant,
            selected: isSelected,
            size,
            shape,
          }),
          isInteractive &&
            "pressable cursor-pointer focus-ring active:scale-[0.97]",
          isDisabled && "pointer-events-none opacity-60",
          className,
        ),
        children: (
          <>
            {leadingContent}
            <span>{children}</span>
            {trailingCount}
            {endIcon}
          </>
        ),
      } as useRender.ComponentProps<"button">,
      props,
    ),
  });

  if (hasDelete && !render) {
    return (
      <div
        data-slot="chip"
        data-variant={resolvedVariant}
        data-selected={isSelected ? "true" : undefined}
        data-disabled={isDisabled ? "true" : undefined}
        aria-disabled={isDisabled ? "true" : undefined}
        aria-busy={loading ? "true" : undefined}
        className={cn(
          chipVariants({
            variant: resolvedVariant,
            selected: isSelected,
            size,
            shape,
          }),
          "pe-1",
          isDisabled && "pointer-events-none opacity-60",
          className,
        )}
      >
        {isInteractive ? (
          <button
            type="button"
            disabled={isDisabled}
            aria-pressed={isSelectable ? isSelected : undefined}
            onClick={handleToggleOrClick}
            {...iconAnimationProps(isDisabled)}
            className="inline-flex pressable items-center gap-1 rounded-full focus-ring outline-none"
          >
            {leadingContent}
            <span>{children}</span>
            {trailingCount}
            {endIcon}
          </button>
        ) : (
          <span className="inline-flex items-center gap-1">
            {leadingContent}
            <span>{children}</span>
            {trailingCount}
            {endIcon}
          </span>
        )}
        <button
          type="button"
          data-slot="chip-delete"
          disabled={isDisabled}
          aria-label={deleteLabel}
          onClick={handleDelete}
          {...iconAnimationProps(isDisabled)}
          className="relative inline-flex size-6 shrink-0 pressable items-center justify-center rounded-full opacity-75 focus-ring transition-opacity duration-(--duration-tap) hover-capable:hover:bg-foreground/12 hover-capable:hover:opacity-100 motion-reduce:transition-none pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-touch pointer-coarse:before:min-w-touch"
        >
          <XIcon className="size-4" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return rendered;
}

export { Chip, ChipGroup, chipVariants };
export type { ChipGroupProps, ChipGroupType, ChipGroupValue, ChipProps };
