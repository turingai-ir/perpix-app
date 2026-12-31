import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { CheckIcon, MinusIcon } from "@animateicons/react/lucide";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { withIconAnimation } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";

const checkboxVariants = cva(
  "peer relative inline-flex shrink-0 pressable cursor-pointer items-center justify-center rounded-sm border align-middle focus-ring transition-[background-color,border-color,box-shadow,transform] duration-(--duration-press) outline-none disabled:cursor-not-allowed disabled:opacity-55 data-indeterminate:border-primary data-indeterminate:bg-primary data-indeterminate:text-primary-foreground data-indeterminate:shadow-raised motion-reduce:transition-none forced-colors:border-[ButtonText] forced-colors:data-indeterminate:border-[Highlight] forced-colors:data-indeterminate:bg-[Highlight] forced-colors:data-indeterminate:text-[HighlightText] pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-touch pointer-coarse:before:min-w-touch pointer-coarse:before:content-[''] data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground data-checked:shadow-raised forced-colors:data-checked:border-[Highlight] forced-colors:data-checked:bg-[Highlight] forced-colors:data-checked:text-[HighlightText] data-disabled:cursor-not-allowed data-disabled:opacity-55",
  {
    variants: {
      variant: {
        default:
          "border-foreground/50 bg-foreground/5 hover-capable:hover:border-foreground/70",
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

type CheckboxProps = CheckboxPrimitive.Root.Props &
  VariantProps<typeof checkboxVariants> & {
    /** Visual error state. Sets destructive border and aria-invalid. */
    error?: boolean;
    /** Whether to trigger tactile haptic vibration on toggle. Defaults to true. */
    haptic?: boolean;
  };

function Checkbox({
  className,
  variant = "default",
  size = "default",
  error = false,
  haptic = true,
  onCheckedChange,
  onMouseEnter,
  onMouseLeave,
  onPointerDown,
  onPointerCancel,
  "aria-invalid": ariaInvalid,
  ...props
}: CheckboxProps) {
  const resolvedVariant = variant ?? "default";
  const resolvedSize = size ?? "default";

  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      data-variant={resolvedVariant}
      data-error={error ? "" : undefined}
      aria-invalid={ariaInvalid ?? (error ? true : undefined)}
      onCheckedChange={(checked, event) => {
        if (haptic) triggerHaptic("selection");
        onCheckedChange?.(checked, event);
      }}
      {...withIconAnimation(
        { onMouseEnter, onMouseLeave, onPointerDown, onPointerCancel },
        Boolean(props.disabled),
      )}
      className={cn(
        checkboxVariants({ variant: resolvedVariant, size: resolvedSize }),
        error &&
          "border-destructive bg-destructive/10 data-checked:border-destructive",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex motion-pop items-center justify-center text-current"
      >
        {/* The icon wrapper sets its own `display`, so visibility is toggled one level up. */}
        <span className="flex [[data-indeterminate]_&]:hidden">
          <CheckIcon
            aria-hidden="true"
            className="size-3 pointer-coarse:size-4"
          />
        </span>
        <span className="hidden [[data-indeterminate]_&]:flex">
          <MinusIcon
            aria-hidden="true"
            className="size-3 pointer-coarse:size-4"
          />
        </span>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox, checkboxVariants, type CheckboxProps };
