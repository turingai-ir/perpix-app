import { Toolbar as ToolbarPrimitive } from "@base-ui/react/toolbar";
import { cva, type VariantProps } from "class-variance-authority";
import { useScrollEdgeFade } from "@perpix/ui/hooks/use-scroll-edge-fade";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import {
  pulseChildIcons,
  triggerChildIcons,
} from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";

const toolbarVariants = cva(
  "inline-flex max-w-full items-center gap-1 overflow-hidden rounded-card p-1 select-none data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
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
  children,
  ...props
}: ToolbarProps) {
  const resolvedVariant = variant ?? "glass";
  const fade = useScrollEdgeFade<HTMLDivElement>();
  const horizontal = orientation === "horizontal";

  return (
    <ToolbarPrimitive.Root
      data-slot="toolbar"
      data-variant={resolvedVariant}
      orientation={orientation}
      className={cn(toolbarVariants({ variant: resolvedVariant }), className)}
      {...props}
    >
      {/* The scrolling lives in here so the fade masks the buttons, not the glass behind them. */}
      <div
        ref={horizontal ? fade.ref : undefined}
        style={horizontal ? fade.style : undefined}
        className={cn(
          "flex min-w-0 gap-1",
          horizontal
            ? "items-center overflow-x-auto"
            : "flex-col items-stretch",
        )}
      >
        {children}
      </div>
    </ToolbarPrimitive.Root>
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
  "relative inline-flex shrink-0 pressable cursor-pointer items-center justify-center gap-1 rounded-control text-footnote font-semibold whitespace-nowrap focus-ring transition-[background-color,color,transform] duration-(--duration-tap) select-none disabled:pointer-events-none disabled:opacity-60 motion-reduce:transition-none data-disabled:pointer-events-none data-disabled:opacity-60 forced-colors:data-active:bg-[Highlight] forced-colors:data-active:text-[HighlightText] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        plain:
          "text-foreground/80 hover-capable:hover:bg-foreground/8 hover-capable:hover:text-foreground active:bg-foreground/14 data-active:bg-primary/14 data-active:text-primary",
        glass: "glass hover-capable:hover:brightness-105 data-active:glass-tinted",
        tinted: "glass-tinted hover-capable:hover:brightness-110",
        destructive:
          "text-destructive hover-capable:hover:bg-destructive/12 data-active:bg-destructive/18",
      },
      size: {
        sm: "h-8 px-2 pointer-coarse:min-h-touch pointer-coarse:px-3",
        default: "h-9 px-3 pointer-coarse:min-h-touch pointer-coarse:px-4",
        icon: "size-9 pointer-coarse:min-h-touch pointer-coarse:min-w-touch",
        "icon-sm":
          "size-8 pointer-coarse:min-h-touch pointer-coarse:min-w-touch [&_svg:not([class*='size-'])]:size-4",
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
  onMouseEnter,
  onMouseLeave,
  onPointerDown,
  onPointerCancel,
  ...props
}: ToolbarButtonProps) {
  const handleClick: ToolbarPrimitive.Button.Props["onClick"] = (event) => {
    if (disabled) return;
    pulseChildIcons(event.currentTarget);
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
      onMouseEnter={(event) => {
        if (!disabled) triggerChildIcons(event.currentTarget, true);
        onMouseEnter?.(event);
      }}
      onMouseLeave={(event) => {
        triggerChildIcons(event.currentTarget, false);
        onMouseLeave?.(event);
      }}
      onPointerDown={(event) => {
        if (!disabled && event.pointerType !== "mouse") {
          pulseChildIcons(event.currentTarget);
        }
        onPointerDown?.(event);
      }}
      onPointerCancel={(event) => {
        if (event.pointerType !== "mouse") {
          triggerChildIcons(event.currentTarget, false);
        }
        onPointerCancel?.(event);
      }}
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
        "mx-1 h-5 w-px shrink-0 bg-border/60 [[data-orientation=vertical]_&]:mx-0 [[data-orientation=vertical]_&]:my-1 [[data-orientation=vertical]_&]:h-px [[data-orientation=vertical]_&]:w-5",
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
        "inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-control px-2 text-footnote font-medium text-primary underline-offset-4 focus-ring hover-capable:hover:underline pointer-coarse:min-h-touch",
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
        "h-9 min-w-0 rounded-control glass-subtle px-2 text-footnote text-foreground tabular-nums focus-ring placeholder:text-muted-foreground pointer-coarse:min-h-touch pointer-coarse:text-base",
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
