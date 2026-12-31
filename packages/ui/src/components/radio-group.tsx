import type { ComponentProps } from "react";
import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { withIconAnimation } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";

type RadioGroupProps = RadioGroupPrimitive.Props & {
  /** Layout direction for radio options */
  orientation?: "vertical" | "horizontal";
  /** Whether to trigger tactile selection feedback on change. Defaults to true. */
  haptic?: boolean;
};

function RadioGroup({
  className,
  orientation = "vertical",
  haptic = true,
  onValueChange,
  ...props
}: RadioGroupProps) {
  const handleValueChange: RadioGroupPrimitive.Props["onValueChange"] = (
    value,
    eventDetails,
  ) => {
    if (haptic) triggerHaptic("selection");
    onValueChange?.(value, eventDetails);
  };

  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      data-orientation={orientation}
      onValueChange={handleValueChange}
      className={cn(
        orientation === "horizontal"
          ? "flex flex-wrap items-center gap-3"
          : "grid gap-2",
        className,
      )}
      {...props}
    />
  );
}

const radioItemVariants = cva(
  "peer relative inline-flex shrink-0 pressable cursor-pointer items-center justify-center rounded-full border align-middle focus-ring transition-[background-color,border-color,box-shadow,transform] duration-(--duration-press) outline-none disabled:cursor-not-allowed disabled:opacity-55 motion-reduce:transition-none forced-colors:border-[ButtonText] pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-touch pointer-coarse:before:min-w-touch pointer-coarse:before:content-[''] data-checked:border-primary data-checked:bg-primary data-checked:shadow-raised forced-colors:data-checked:border-[Highlight] forced-colors:data-checked:bg-[Highlight] data-disabled:cursor-not-allowed data-disabled:opacity-55",
  {
    variants: {
      variant: {
        default:
          "border-foreground/50 bg-card/85 hover-capable:hover:border-foreground/70",
        glass: "glass-flat border-foreground/50",
      },
      size: {
        sm: "size-4 pointer-coarse:size-6",
        default: "size-5 pointer-coarse:size-6",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type RadioGroupItemProps = RadioPrimitive.Root.Props &
  VariantProps<typeof radioItemVariants>;

function RadioGroupItem({
  className,
  variant = "default",
  size = "default",
  ...props
}: RadioGroupItemProps) {
  const resolvedVariant = variant ?? "default";
  const resolvedSize = size ?? "default";

  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      data-variant={resolvedVariant}
      data-size={resolvedSize}
      className={cn(
        radioItemVariants({ variant: resolvedVariant, size: resolvedSize }),
        className,
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="flex items-center justify-center"
      >
        <span
          aria-hidden="true"
          className={cn(
            "size-2 rounded-full bg-primary-foreground forced-colors:bg-[HighlightText]",
          )}
        />
      </RadioPrimitive.Indicator>
    </RadioPrimitive.Root>
  );
}

type RadioGroupCardProps = ComponentProps<"label">;

/**
 * Clickable card container for a radio option with title and description.
 */
function RadioGroupCard({
  className,
  onMouseEnter,
  onMouseLeave,
  onPointerDown,
  onPointerCancel,
  ...props
}: RadioGroupCardProps) {
  return (
    // The radio control is passed as a child, so the label wraps it.
    // oxlint-disable-next-line jsx-a11y/label-has-associated-control
    <label
      data-slot="radio-group-card"
      {...withIconAnimation({
        onMouseEnter,
        onMouseLeave,
        onPointerDown,
        onPointerCancel,
      })}
      className={cn(
        "flex min-h-10 cursor-pointer items-start gap-3 rounded-control glass-subtle p-3 transition-[background-color,border-color] duration-(--duration-tap) select-none has-data-checked:border-primary/50 has-data-checked:bg-primary/8 has-data-disabled:cursor-not-allowed has-data-disabled:opacity-55 motion-reduce:transition-none hover-capable:hover:bg-foreground/4",
        className,
      )}
      {...props}
    />
  );
}

export { RadioGroup, RadioGroupItem, RadioGroupCard, radioItemVariants };
export type { RadioGroupProps, RadioGroupItemProps, RadioGroupCardProps };
