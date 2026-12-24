import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { withIconAnimation } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";

const toggleVariants = cva(
  "relative inline-flex shrink-0 pressable cursor-default items-center justify-center gap-1 align-middle font-medium whitespace-nowrap focus-ring transition-[background-color,color,border-color,transform] duration-(--duration-tap) ease-(--ease-spring) outline-none select-none motion-reduce:transition-none forced-colors:border forced-colors:border-[ButtonText] forced-colors:data-pressed:bg-[Highlight] forced-colors:data-pressed:text-[HighlightText] pointer-coarse:min-h-touch data-disabled:pointer-events-none data-disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-muted/65 text-muted-foreground hover-capable:hover:bg-muted hover-capable:hover:text-foreground data-pressed:bg-primary/14 data-pressed:text-primary",
        outline:
          "border border-border bg-transparent text-muted-foreground hover-capable:hover:bg-foreground/6 hover-capable:hover:text-foreground data-pressed:border-primary/40 data-pressed:bg-primary/12 data-pressed:text-primary",
        glass:
          "glass text-foreground hover-capable:hover:brightness-105 data-pressed:glass-tinted data-pressed:text-night-foreground",
        plain:
          "bg-transparent text-muted-foreground hover-capable:hover:bg-foreground/6 hover-capable:hover:text-foreground data-pressed:bg-primary/12 data-pressed:text-primary",
      },
      size: {
        xs: "h-7 px-2 text-caption [&_svg:not([class*='size-'])]:size-4",
        sm: "h-8 px-2 text-footnote",
        default: "h-9 px-3 text-subhead",
        lg: "h-10 px-4 text-body",
      },
      shape: {
        rounded: "rounded-control",
        pill: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      shape: "rounded",
    },
  },
);

type ToggleProps = TogglePrimitive.Props &
  VariantProps<typeof toggleVariants> & {
    /** Triggers selection haptic feedback when pressed (defaults to true) */
    haptic?: boolean;
  };

/**
 * Two-state toggle button built on Base UI `Toggle`, suited for studio toolbars,
 * formatting controls, and segmented actions.
 */
function Toggle({
  className,
  variant = "default",
  size = "default",
  shape = "rounded",
  haptic = true,
  onPressedChange,
  onMouseEnter,
  onMouseLeave,
  onPointerDown,
  onPointerCancel,
  ...props
}: ToggleProps) {
  const resolvedVariant = variant ?? "default";

  return (
    <TogglePrimitive
      data-slot="toggle"
      data-variant={resolvedVariant}
      onPressedChange={(pressed, event) => {
        if (haptic) triggerHaptic("selection");
        onPressedChange?.(pressed, event);
      }}
      {...withIconAnimation(
        { onMouseEnter, onMouseLeave, onPointerDown, onPointerCancel },
        Boolean(props.disabled),
      )}
      className={cn(
        toggleVariants({ variant: resolvedVariant, size, shape }),
        className,
      )}
      {...props}
    />
  );
}

export { Toggle, toggleVariants };
export type { ToggleProps };
