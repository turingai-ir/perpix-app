import type { ComponentProps } from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { CheckIcon } from "@animateicons/react/lucide";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import {
  pulseChildIcons,
  triggerChildIcons,
} from "@perpix/ui/lib/icon-animation";
import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { cn } from "@perpix/ui/lib/utils";

type DropdownMenuProps = MenuPrimitive.Root.Props;

function DropdownMenu(props: DropdownMenuProps) {
  return <MenuPrimitive.Root data-slot="dropdown-menu" {...props} />;
}

type DropdownMenuTriggerProps = MenuPrimitive.Trigger.Props;

function DropdownMenuTrigger(props: DropdownMenuTriggerProps) {
  return <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />;
}

const dropdownMenuVariants = cva(
  "relative isolate flex max-h-[min(calc(100dvh-2.5rem),var(--available-height,calc(100dvh-2.5rem)))] max-w-[calc(100vw-1.5rem)] min-w-52 motion-pop flex-col overflow-hidden overscroll-contain rounded-card p-1 shadow-modal focus-ring outline-none",
  {
    variants: {
      variant: {
        glass:
          "glass [--glass-surface:var(--glass-surface-strong)] [--liquid-fill:color-mix(in_oklch,var(--card)_86%,transparent)]",
        // Opaque: the translucent flat fill lets the page show through a floating surface.
        flat: "glass-flat bg-card",
      },
    },
    defaultVariants: {
      variant: "glass",
    },
  },
);

type DropdownMenuContentProps = MenuPrimitive.Popup.Props &
  VariantProps<typeof dropdownMenuVariants> &
  Pick<
    MenuPrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "collisionPadding"
  > & { positionerClassName?: string };

function DropdownMenuContent({
  className,
  positionerClassName,
  children,
  variant = "glass",
  side = "bottom",
  align = "start",
  sideOffset = 6,
  alignOffset = 0,
  collisionPadding = 12,
  ...props
}: DropdownMenuContentProps) {
  const resolvedVariant = variant ?? "glass";

  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        className={cn("z-50", positionerClassName)}
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
      >
        <MenuPrimitive.Popup
          data-slot="dropdown-menu-content"
          data-variant={resolvedVariant}
          className={cn(
            dropdownMenuVariants({ variant: resolvedVariant }),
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
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

const dropdownMenuItemVariants = cva(
  "relative flex min-h-9 cursor-default items-center gap-2 rounded-control px-3 text-body focus-ring transition-[background-color,color,transform] duration-(--duration-tap) outline-none select-none active:scale-[0.98] motion-reduce:transition-none forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText] pointer-coarse:min-h-touch data-disabled:pointer-events-none data-disabled:opacity-60 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "text-foreground active:bg-primary/15 data-highlighted:bg-primary/10 data-highlighted:text-primary",
        destructive:
          "text-destructive active:bg-destructive/18 data-highlighted:bg-destructive/12",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

type DropdownMenuItemProps = MenuPrimitive.Item.Props &
  VariantProps<typeof dropdownMenuItemVariants> & {
    /** Whether to trigger tactile haptic vibration when clicked. Defaults to true. */
    haptic?: boolean;
  };

function DropdownMenuItem({
  className,
  variant = "default",
  haptic = true,
  onClick,
  onMouseEnter,
  onMouseLeave,
  onPointerDown,
  onPointerCancel,
  ...props
}: DropdownMenuItemProps) {
  const resolvedVariant = variant ?? "default";

  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-variant={resolvedVariant}
      onClick={(event) => {
        if (haptic) triggerHaptic("selection");
        onClick?.(event);
      }}
      onMouseEnter={(event) => {
        if (!props.disabled) triggerChildIcons(event.currentTarget, true);
        onMouseEnter?.(event);
      }}
      onMouseLeave={(event) => {
        triggerChildIcons(event.currentTarget, false);
        onMouseLeave?.(event);
      }}
      onPointerDown={(event) => {
        if (!props.disabled && event.pointerType !== "mouse") {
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
        dropdownMenuItemVariants({ variant: resolvedVariant }),
        className,
      )}
      {...props}
    />
  );
}

type DropdownMenuCheckboxItemProps = MenuPrimitive.CheckboxItem.Props & {
  /** Whether to trigger tactile haptic vibration when toggled. Defaults to true. */
  haptic?: boolean;
};

function DropdownMenuCheckboxItem({
  className,
  children,
  haptic = true,
  onCheckedChange,
  ...props
}: DropdownMenuCheckboxItemProps) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      onCheckedChange={(checked, event) => {
        if (haptic) triggerHaptic("selection");
        onCheckedChange?.(checked, event);
      }}
      className={cn(
        dropdownMenuItemVariants({ variant: "default" }),
        "pe-8",
        className,
      )}
      {...props}
    >
      {children}
      <MenuPrimitive.CheckboxItemIndicator className="absolute end-2 flex items-center justify-center text-primary">
        <CheckIcon aria-hidden="true" />
      </MenuPrimitive.CheckboxItemIndicator>
    </MenuPrimitive.CheckboxItem>
  );
}

type DropdownMenuGroupProps = MenuPrimitive.Group.Props;

function DropdownMenuGroup(props: DropdownMenuGroupProps) {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />;
}

type DropdownMenuLabelProps = MenuPrimitive.GroupLabel.Props;

/** Group heading for menu items. Must be rendered inside `DropdownMenuGroup`. */
function DropdownMenuLabel({ className, ...props }: DropdownMenuLabelProps) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="dropdown-menu-label"
      className={cn("px-2 py-1 text-footnote text-muted-foreground", className)}
      {...props}
    />
  );
}

type DropdownMenuSeparatorProps = MenuPrimitive.Separator.Props;

function DropdownMenuSeparator({
  className,
  ...props
}: DropdownMenuSeparatorProps) {
  return (
    <MenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn("mx-2 my-1 h-px bg-foreground/12", className)}
      {...props}
    />
  );
}

type DropdownMenuShortcutProps = ComponentProps<"span">;

function DropdownMenuShortcut({
  className,
  dir = "ltr",
  ...props
}: DropdownMenuShortcutProps) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      dir={dir}
      className={cn("ms-auto text-footnote text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  dropdownMenuItemVariants,
  dropdownMenuVariants,
  type DropdownMenuCheckboxItemProps,
  type DropdownMenuContentProps,
  type DropdownMenuGroupProps,
  type DropdownMenuItemProps,
  type DropdownMenuLabelProps,
  type DropdownMenuProps,
  type DropdownMenuSeparatorProps,
  type DropdownMenuShortcutProps,
  type DropdownMenuTriggerProps,
};
