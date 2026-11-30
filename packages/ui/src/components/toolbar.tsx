import { Toolbar as ToolbarPrimitive } from "@base-ui/react/toolbar";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { cn } from "@perpix/ui/lib/utils";

const toolbarVariants = cva(
  "inline-flex max-w-full items-center gap-1 rounded-overlay p-1.5 select-none data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
  {
    variants: {
      variant: {
        glass: "glass shadow-popover",
        flat: "glass-flat shadow-popover",
        plain: "bg-transparent p-0",
      },
    },
    defaultVariants: {
      variant: "glass",
    },
  },
);

type ToolbarProps = ToolbarPrimitive.Root.Props &
  VariantProps<typeof toolbarVariants>;

/**
 * Accessible studio toolbar with roving keyboard focus (RTL-aware) and Liquid Glass surfaces.
 */
function Toolbar({
  className,
  variant = "glass",
  orientation = "horizontal",
  ...props
}: ToolbarProps) {
  const resolvedVariant = variant ?? "glass";

  return (
    <ToolbarPrimitive.Root
      data-slot="toolbar"
      data-variant={resolvedVariant}
      orientation={orientation}
      className={cn(toolbarVariants({ variant: resolvedVariant }), className)}
      {...props}
    />
  );
}

type ToolbarGroupProps = ToolbarPrimitive.Group.Props;

function ToolbarGroup({ className, ...props }: ToolbarGroupProps) {
  return (
    <ToolbarPrimitive.Group
      data-slot="toolbar-group"
      className={cn(
        "inline-flex items-center gap-1 [[data-orientation=vertical]_&]:flex-col",
        className,
      )}
      {...props}
    />
  );
}

const toolbarButtonVariants = cva(
  "relative inline-flex shrink-0 pressable items-center justify-center gap-1.5 rounded-control text-footnote font-semibold whitespace-nowrap focus-ring transition-[background-color,color,transform] duration-(--duration-tap) select-none motion-reduce:transition-none disabled:pointer-events-none disabled:opacity-45 data-disabled:pointer-events-none data-disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5 forced-colors:data-active:bg-[Highlight] forced-colors:data-active:text-[HighlightText]",
  {
    variants: {
      variant: {
        plain:
          "text-foreground/80 hover:bg-foreground/8 hover:text-foreground data-active:bg-primary/14 data-active:text-primary",
        glass:
          "glass hover:brightness-105 data-active:glass-tinted data-active:text-primary",
        tinted: "glass-tinted text-primary hover:brightness-110",
        destructive:
          "text-destructive hover:bg-destructive/12 data-active:bg-destructive/18",
      },
      size: {
        sm: "h-8 px-2.5 pointer-coarse:min-h-11 pointer-coarse:px-3.5",
        default: "h-9 px-3 pointer-coarse:min-h-11 pointer-coarse:px-4",
        icon: "size-9 pointer-coarse:min-h-11 pointer-coarse:min-w-11",
        "icon-sm":
          "size-8 pointer-coarse:min-h-11 pointer-coarse:min-w-11 [&_svg:not([class*='size-'])]:size-4",
      },
    },
    defaultVariants: {
      variant: "plain",
      size: "icon",
    },
  },
);

type ToolbarButtonProps = ToolbarPrimitive.Button.Props &
  VariantProps<typeof toolbarButtonVariants> & {
    /** Highlights the button as the currently active studio tool */
    active?: boolean;
  };

function ToolbarButton({
  className,
  variant = "plain",
  size = "icon",
  active = false,
  disabled,
  onClick,
  ...props
}: ToolbarButtonProps) {
  const handleClick: ToolbarPrimitive.Button.Props["onClick"] = (event) => {
    if (disabled) return;
    triggerHaptic("selection");
    onClick?.(event);
  };

  return (
    <ToolbarPrimitive.Button
      data-slot="toolbar-button"
      data-active={active ? "" : undefined}
      aria-pressed={active || undefined}
      disabled={disabled}
      onClick={handleClick}
      className={cn(
        toolbarButtonVariants({
          variant: variant ?? "plain",
          size: size ?? "icon",
        }),
        className,
      )}
      {...props}
    />
  );
}

type ToolbarSeparatorProps = ToolbarPrimitive.Separator.Props;

function ToolbarSeparator({ className, ...props }: ToolbarSeparatorProps) {
  return (
    <ToolbarPrimitive.Separator
      data-slot="toolbar-separator"
      className={cn(
        "mx-0.5 h-5 w-px shrink-0 bg-border/60 [[data-orientation=vertical]_&]:mx-0 [[data-orientation=vertical]_&]:my-0.5 [[data-orientation=vertical]_&]:h-px [[data-orientation=vertical]_&]:w-5",
        className,
      )}
      {...props}
    />
  );
}

type ToolbarLinkProps = ToolbarPrimitive.Link.Props;

function ToolbarLink({ className, ...props }: ToolbarLinkProps) {
  return (
    <ToolbarPrimitive.Link
      data-slot="toolbar-link"
      className={cn(
        "inline-flex min-h-9 items-center gap-1.5 rounded-control px-2.5 text-footnote font-medium text-primary underline-offset-4 hover:underline focus-ring pointer-coarse:min-h-11",
        className,
      )}
      {...props}
    />
  );
}

type ToolbarInputProps = ToolbarPrimitive.Input.Props;

function ToolbarInput({ className, ...props }: ToolbarInputProps) {
  return (
    <ToolbarPrimitive.Input
      data-slot="toolbar-input"
      className={cn(
        "glass-subtle h-9 min-w-0 rounded-control px-2.5 text-footnote text-foreground tabular-nums placeholder:text-muted-foreground focus-ring pointer-coarse:min-h-11 pointer-coarse:text-base",
        className,
      )}
      {...props}
    />
  );
}

export {
  Toolbar,
  ToolbarGroup,
  ToolbarButton,
  ToolbarSeparator,
  ToolbarLink,
  ToolbarInput,
  toolbarVariants,
  toolbarButtonVariants,
};
export type {
  ToolbarProps,
  ToolbarGroupProps,
  ToolbarButtonProps,
  ToolbarSeparatorProps,
  ToolbarLinkProps,
  ToolbarInputProps,
};
