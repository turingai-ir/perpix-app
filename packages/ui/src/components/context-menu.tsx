import type { ComponentProps } from "react";
import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu";
import { CaretRightIcon, CheckIcon } from "@phosphor-icons/react";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { cn } from "@perpix/ui/lib/utils";

type ContextMenuProps = ContextMenuPrimitive.Root.Props;

function ContextMenu(props: ContextMenuProps) {
  return <ContextMenuPrimitive.Root data-slot="context-menu" {...props} />;
}

type ContextMenuTriggerProps = ContextMenuPrimitive.Trigger.Props;

function ContextMenuTrigger(props: ContextMenuTriggerProps) {
  return (
    <ContextMenuPrimitive.Trigger
      data-slot="context-menu-trigger"
      {...props}
    />
  );
}

const contextMenuVariants = cva(
  "relative isolate max-h-[min(calc(100dvh-2.5rem),var(--available-height,calc(100dvh-2.5rem)))] max-w-[calc(100vw-1.5rem)] min-w-52 motion-pop overflow-y-auto overscroll-contain rounded-overlay p-1.5 shadow-modal focus-ring outline-none",
  {
    variants: {
      variant: {
        glass: "glass",
        flat: "glass-flat",
      },
    },
    defaultVariants: {
      variant: "glass",
    },
  },
);

type ContextMenuContentProps = ContextMenuPrimitive.Popup.Props &
  VariantProps<typeof contextMenuVariants> &
  Pick<
    ContextMenuPrimitive.Positioner.Props,
    "sideOffset" | "alignOffset" | "collisionPadding"
  >;

/**
 * Floating Liquid Glass popup for canvas, layer, and text right-click context menus.
 */
function ContextMenuContent({
  className,
  variant = "glass",
  sideOffset = 4,
  alignOffset = 0,
  collisionPadding = 12,
  ...props
}: ContextMenuContentProps) {
  const resolvedVariant = variant ?? "glass";

  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Positioner
        className="z-50"
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
      >
        <ContextMenuPrimitive.Popup
          data-slot="context-menu-content"
          data-variant={resolvedVariant}
          className={cn(
            contextMenuVariants({ variant: resolvedVariant }),
            className,
          )}
          {...props}
        />
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPrimitive.Portal>
  );
}

const contextMenuItemVariants = cva(
  "relative flex min-h-9 cursor-default items-center gap-2 rounded-control px-3 text-body transition-[background-color,color,transform] duration-(--duration-tap) outline-none select-none motion-reduce:transition-none active:scale-[0.98] pointer-coarse:min-h-11 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText]",
  {
    variants: {
      variant: {
        default:
          "text-foreground data-highlighted:bg-primary/10 data-highlighted:text-primary active:bg-primary/15",
        destructive:
          "text-destructive data-highlighted:bg-destructive/12 active:bg-destructive/18",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

type ContextMenuItemProps = ContextMenuPrimitive.Item.Props &
  VariantProps<typeof contextMenuItemVariants>;

function ContextMenuItem({
  className,
  variant = "default",
  onClick,
  ...props
}: ContextMenuItemProps) {
  const resolvedVariant = variant ?? "default";

  const handleClick: ContextMenuPrimitive.Item.Props["onClick"] = (event) => {
    triggerHaptic(resolvedVariant === "destructive" ? "medium" : "light");
    onClick?.(event);
  };

  return (
    <ContextMenuPrimitive.Item
      data-slot="context-menu-item"
      data-variant={resolvedVariant}
      onClick={handleClick}
      className={cn(
        contextMenuItemVariants({ variant: resolvedVariant }),
        className,
      )}
      {...props}
    />
  );
}

type ContextMenuCheckboxItemProps = ContextMenuPrimitive.CheckboxItem.Props;

function ContextMenuCheckboxItem({
  className,
  children,
  onClick,
  ...props
}: ContextMenuCheckboxItemProps) {
  const handleClick: ContextMenuPrimitive.CheckboxItem.Props["onClick"] = (
    event,
  ) => {
    triggerHaptic("selection");
    onClick?.(event);
  };

  return (
    <ContextMenuPrimitive.CheckboxItem
      data-slot="context-menu-checkbox-item"
      onClick={handleClick}
      className={cn(
        "relative flex min-h-9 cursor-default items-center gap-2 rounded-control ps-8 pe-3 text-body text-foreground transition-[background-color,color,transform] duration-(--duration-tap) outline-none select-none motion-reduce:transition-none active:scale-[0.98] pointer-coarse:min-h-11 data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-primary/10 data-highlighted:text-primary forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText]",
        className,
      )}
      {...props}
    >
      <span className="pointer-events-none absolute start-2.5 flex size-4 items-center justify-center">
        <ContextMenuPrimitive.CheckboxItemIndicator>
          <CheckIcon weight="bold" aria-hidden="true" className="size-3.5" />
        </ContextMenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.CheckboxItem>
  );
}

type ContextMenuRadioGroupProps = ContextMenuPrimitive.RadioGroup.Props;

function ContextMenuRadioGroup(props: ContextMenuRadioGroupProps) {
  return (
    <ContextMenuPrimitive.RadioGroup
      data-slot="context-menu-radio-group"
      {...props}
    />
  );
}

type ContextMenuRadioItemProps = ContextMenuPrimitive.RadioItem.Props;

function ContextMenuRadioItem({
  className,
  children,
  onClick,
  ...props
}: ContextMenuRadioItemProps) {
  const handleClick: ContextMenuPrimitive.RadioItem.Props["onClick"] = (
    event,
  ) => {
    triggerHaptic("selection");
    onClick?.(event);
  };

  return (
    <ContextMenuPrimitive.RadioItem
      data-slot="context-menu-radio-item"
      onClick={handleClick}
      className={cn(
        "relative flex min-h-9 cursor-default items-center gap-2 rounded-control ps-8 pe-3 text-body text-foreground transition-[background-color,color,transform] duration-(--duration-tap) outline-none select-none motion-reduce:transition-none active:scale-[0.98] pointer-coarse:min-h-11 data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-primary/10 data-highlighted:text-primary forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText]",
        className,
      )}
      {...props}
    >
      <span className="pointer-events-none absolute start-2.5 flex size-4 items-center justify-center">
        <ContextMenuPrimitive.RadioItemIndicator>
          <CheckIcon weight="bold" aria-hidden="true" className="size-3.5" />
        </ContextMenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.RadioItem>
  );
}

type ContextMenuGroupProps = ContextMenuPrimitive.Group.Props;

function ContextMenuGroup(props: ContextMenuGroupProps) {
  return (
    <ContextMenuPrimitive.Group data-slot="context-menu-group" {...props} />
  );
}

type ContextMenuLabelProps = ContextMenuPrimitive.GroupLabel.Props;

function ContextMenuLabel({ className, ...props }: ContextMenuLabelProps) {
  return (
    <ContextMenuPrimitive.GroupLabel
      data-slot="context-menu-label"
      className={cn(
        "px-3 py-1.5 text-caption font-semibold text-muted-foreground select-none",
        className,
      )}
      {...props}
    />
  );
}

type ContextMenuSeparatorProps = ContextMenuPrimitive.Separator.Props;

function ContextMenuSeparator({
  className,
  ...props
}: ContextMenuSeparatorProps) {
  return (
    <ContextMenuPrimitive.Separator
      data-slot="context-menu-separator"
      className={cn("my-1 h-px bg-border/50", className)}
      {...props}
    />
  );
}

type ContextMenuShortcutProps = ComponentProps<"span">;

function ContextMenuShortcut({
  className,
  ...props
}: ContextMenuShortcutProps) {
  return (
    <span
      data-slot="context-menu-shortcut"
      dir="ltr"
      className={cn(
        "ms-auto text-caption tracking-wider text-muted-foreground tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

type ContextMenuSubProps = ContextMenuPrimitive.SubmenuRoot.Props;

function ContextMenuSub(props: ContextMenuSubProps) {
  return (
    <ContextMenuPrimitive.SubmenuRoot
      data-slot="context-menu-sub"
      {...props}
    />
  );
}

type ContextMenuSubTriggerProps = ContextMenuPrimitive.SubmenuTrigger.Props;

function ContextMenuSubTrigger({
  className,
  children,
  ...props
}: ContextMenuSubTriggerProps) {
  return (
    <ContextMenuPrimitive.SubmenuTrigger
      data-slot="context-menu-sub-trigger"
      className={cn(
        "relative flex min-h-9 cursor-default items-center gap-2 rounded-control px-3 text-body text-foreground transition-[background-color,color] duration-(--duration-tap) outline-none select-none motion-reduce:transition-none pointer-coarse:min-h-11 data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-primary/10 data-highlighted:text-primary data-popup-open:bg-primary/10 [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      {children}
      <CaretRightIcon
        aria-hidden="true"
        className="ms-auto size-3.5 text-muted-foreground rtl:rotate-180"
      />
    </ContextMenuPrimitive.SubmenuTrigger>
  );
}

type ContextMenuSubContentProps = ContextMenuContentProps;

function ContextMenuSubContent({
  className,
  variant = "glass",
  sideOffset = 2,
  alignOffset = -4,
  collisionPadding = 12,
  ...props
}: ContextMenuSubContentProps) {
  const resolvedVariant = variant ?? "glass";

  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Positioner
        className="z-50"
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
      >
        <ContextMenuPrimitive.Popup
          data-slot="context-menu-sub-content"
          data-variant={resolvedVariant}
          className={cn(
            contextMenuVariants({ variant: resolvedVariant }),
            className,
          )}
          {...props}
        />
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPrimitive.Portal>
  );
}

export {
  ContextMenu,
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuCheckboxItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuGroup,
  ContextMenuLabel,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubTrigger,
  ContextMenuSubContent,
  contextMenuVariants,
  contextMenuItemVariants,
};
export type {
  ContextMenuProps,
  ContextMenuTriggerProps,
  ContextMenuContentProps,
  ContextMenuItemProps,
  ContextMenuCheckboxItemProps,
  ContextMenuRadioGroupProps,
  ContextMenuRadioItemProps,
  ContextMenuGroupProps,
  ContextMenuLabelProps,
  ContextMenuSeparatorProps,
  ContextMenuShortcutProps,
  ContextMenuSubProps,
  ContextMenuSubTriggerProps,
  ContextMenuSubContentProps,
};
