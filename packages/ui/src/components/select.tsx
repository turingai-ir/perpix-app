import type { ComponentProps } from "react";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { CaretDownIcon, CheckIcon } from "@phosphor-icons/react";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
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
  "group/select-trigger flex h-10 w-full items-center justify-between gap-2 rounded-control border px-3.5 py-2 text-body text-foreground focus-ring transition-colors outline-none disabled:cursor-not-allowed disabled:opacity-55 data-disabled:cursor-not-allowed data-disabled:opacity-55 pointer-coarse:h-11 [&_svg]:size-4 [&_svg]:shrink-0 forced-colors:border-[ButtonText]",
  {
    variants: {
      variant: {
        default:
          "border-foreground/20 bg-card/80 shadow-raised hover:border-foreground/30",
        glass: "glass border-glass-edge-light",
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
      className={cn(
        selectTriggerVariants({ variant: resolvedVariant }),
        error && "border-destructive bg-destructive/8",
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon className="ms-auto flex items-center">
        <CaretDownIcon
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
        className="z-50"
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          className={cn(
            "relative isolate max-h-[min(20rem,var(--available-height,20rem))] min-w-(--anchor-width) max-w-[calc(100vw-1.5rem)] motion-pop overflow-y-auto overscroll-contain rounded-overlay glass p-1.5 shadow-modal outline-none",
            className,
          )}
          {...props}
        >
          {children}
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
}

type SelectItemProps = SelectPrimitive.Item.Props;

function SelectItem({ className, children, ...props }: SelectItemProps) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex min-h-9 w-full cursor-default items-center rounded-control ps-3 pe-8 text-body transition-[background-color,color,transform] duration-(--duration-tap) outline-none select-none motion-reduce:transition-none active:scale-[0.98] active:bg-primary/15 data-highlighted:bg-primary/10 data-highlighted:text-primary pointer-coarse:min-h-11 data-selected:font-semibold data-disabled:pointer-events-none data-disabled:opacity-50 forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText]",
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute end-2.5 flex items-center justify-center text-primary">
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
      className={cn(
        "px-2.5 py-1.5 text-footnote text-muted-foreground",
        className,
      )}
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

export {
  Select,
  SelectContent,
  SelectEmpty,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
  selectTriggerVariants,
  type SelectContentProps,
  type SelectEmptyProps,
  type SelectGroupProps,
  type SelectItemProps,
  type SelectLabelProps,
  type SelectProps,
  type SelectSeparatorProps,
  type SelectTriggerProps,
  type SelectValueProps,
};
