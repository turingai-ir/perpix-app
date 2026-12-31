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
          "bg-muted/65 text-muted-foreground data-pressed:selected-state hover-capable:hover:bg-muted hover-capable:hover:text-foreground",
        /** One of a few in a track, the same look as segmented tabs. */
        segment:
          "border border-transparent bg-transparent text-muted-foreground data-pressed:border-glass-edge-light data-pressed:bg-card data-pressed:text-foreground data-pressed:shadow-raised dark:data-pressed:bg-foreground/14 hover-capable:hover:text-foreground",
        outline:
          "border border-border bg-transparent text-muted-foreground data-pressed:selected-state hover-capable:hover:bg-foreground/6 hover-capable:hover:text-foreground",
        glass:
          "glass text-foreground data-pressed:selected-state hover-capable:hover:brightness-105",
        plain:
          "bg-transparent text-muted-foreground data-pressed:selected-state hover-capable:hover:bg-foreground/6 hover-capable:hover:text-foreground",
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
