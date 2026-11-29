import type { ComponentProps } from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { Menubar as MenubarPrimitive } from "@base-ui/react/menubar";
import { CaretRightIcon, CheckIcon, CircleIcon } from "@phosphor-icons/react";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { cn } from "@perpix/ui/lib/utils";

const menubarVariants = cva(
  "inline-flex max-w-full flex-wrap items-center gap-1 rounded-card p-1 transition-[background-color,box-shadow] duration-(--duration-press) ease-(--ease-spring) motion-reduce:transition-none forced-colors:border forced-colors:border-[CanvasText]",
  {
    variants: {
      variant: {
        glass: "glass",
        flat: "glass-flat",
        solid: "bg-card text-card-foreground shadow-raised",
      },
      size: {
        sm: "min-h-9",
        default: "min-h-11",
      },
    },
    defaultVariants: {
      variant: "glass",
      size: "default",
    },
  },
);

type MenubarProps = MenubarPrimitive.Props &
  VariantProps<typeof menubarVariants>;

/**
 * Horizontal application menu bar built on Base UI `Menubar` with roving focus,
 * hover-switching when open, RTL support, and Liquid Glass surfaces.
 */
function Menubar({
  className,
  variant = "glass",
  size = "default",
  ...props
}: MenubarProps) {
  const resolvedVariant = variant ?? "glass";

  return (
    <MenubarPrimitive
      data-slot="menubar"
      data-variant={resolvedVariant}
      className={cn(
        menubarVariants({ variant: resolvedVariant, size }),
        className,
      )}
      {...props}
    />
  );
}

type MenubarMenuProps = MenuPrimitive.Root.Props;

function MenubarMenu(props: MenubarMenuProps) {
  return <MenuPrimitive.Root data-slot="menubar-menu" {...props} />;
}

const menubarTriggerVariants = cva(
  "pressable focus-ring relative inline-flex cursor-default items-center rounded-control px-3 py-1.5 text-subhead font-medium text-foreground transition-[background-color,color,transform] duration-(--duration-tap) outline-none select-none hover:bg-foreground/8 data-popup-open:bg-primary/12 data-popup-open:text-primary data-disabled:pointer-events-none data-disabled:opacity-50 pointer-coarse:min-h-11 motion-reduce:transition-none forced-colors:data-popup-open:bg-[Highlight] forced-colors:data-popup-open:text-[HighlightText]",
);

type MenubarTriggerProps = MenuPrimitive.Trigger.Props & {
  /** Whether to trigger tactile haptic feedback on press. Defaults to true. */
  haptic?: boolean;
};

function MenubarTrigger({
  className,
  haptic = true,
  onClick,
  ...props
}: MenubarTriggerProps) {
  return (
    <MenuPrimitive.Trigger
      data-slot="menubar-trigger"
      onClick={(event) => {
        if (haptic) triggerHaptic("selection");
        onClick?.(event);
      }}
      className={cn(menubarTriggerVariants(), className)}
      {...props}
    />
  );
}

const menubarContentVariants = cva(
  "relative isolate max-h-[min(calc(100dvh-2.5rem),var(--available-height,calc(100dvh-2.5rem)))] max-w-[calc(100vw-1.5rem)] min-w-52 motion-pop overflow-y-auto overscroll-contain rounded-overlay p-1.5 shadow-modal focus-ring outline-none forced-colors:border forced-colors:border-[CanvasText]",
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

type MenubarContentProps = MenuPrimitive.Popup.Props &
  VariantProps<typeof menubarContentVariants> &
  Pick<
    MenuPrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "collisionPadding"
  >;

function MenubarContent({
  className,
  variant = "glass",
  side = "bottom",
  align = "start",
  sideOffset = 6,
  alignOffset = 0,
  collisionPadding = 12,
  ...props
}: MenubarContentProps) {
  const resolvedVariant = variant ?? "glass";

  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        className="z-50"
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
      >
        <MenuPrimitive.Popup
          data-slot="menubar-content"
          data-variant={resolvedVariant}
          className={cn(
            menubarContentVariants({ variant: resolvedVariant }),
            className,
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

const menubarItemVariants = cva(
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

type MenubarItemProps = MenuPrimitive.Item.Props &
  VariantProps<typeof menubarItemVariants> & {
    /** Adds leading inline padding so label aligns with checkbox/radio items */
    inset?: boolean;
    /** Whether to trigger tactile haptic vibration when clicked. Defaults to true. */
    haptic?: boolean;
  };

function MenubarItem({
  className,
  variant = "default",
  inset = false,
  haptic = true,
  onClick,
  ...props
}: MenubarItemProps) {
  const resolvedVariant = variant ?? "default";

  return (
    <MenuPrimitive.Item
      data-slot="menubar-item"
      data-variant={resolvedVariant}
      data-inset={inset ? "true" : undefined}
      onClick={(event) => {
        if (haptic) triggerHaptic("selection");
        onClick?.(event);
      }}
      className={cn(
        menubarItemVariants({ variant: resolvedVariant }),
        inset && "ps-8",
        className,
      )}
      {...props}
    />
  );
}

type MenubarCheckboxItemProps = MenuPrimitive.CheckboxItem.Props & {
  /** Whether to trigger tactile haptic vibration when toggled. Defaults to true. */
  haptic?: boolean;
};

function MenubarCheckboxItem({
  className,
  children,
  haptic = true,
  onCheckedChange,
  ...props
}: MenubarCheckboxItemProps) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="menubar-checkbox-item"
      onCheckedChange={(checked, event) => {
        if (haptic) triggerHaptic("selection");
        onCheckedChange?.(checked, event);
      }}
      className={cn(
        menubarItemVariants({ variant: "default" }),
        "pe-8",
        className,
      )}
      {...props}
    >
      {children}
      <MenuPrimitive.CheckboxItemIndicator className="absolute end-2.5 flex items-center justify-center text-primary">
        <CheckIcon aria-hidden="true" />
      </MenuPrimitive.CheckboxItemIndicator>
    </MenuPrimitive.CheckboxItem>
  );
}

type MenubarRadioGroupProps = MenuPrimitive.RadioGroup.Props;

function MenubarRadioGroup(props: MenubarRadioGroupProps) {
  return <MenuPrimitive.RadioGroup data-slot="menubar-radio-group" {...props} />;
}

type MenubarRadioItemProps = MenuPrimitive.RadioItem.Props & {
  /** Whether to trigger tactile haptic vibration when selected. Defaults to true. */
  haptic?: boolean;
};

function MenubarRadioItem({
  className,
  children,
  haptic = true,
  onClick,
  ...props
}: MenubarRadioItemProps) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="menubar-radio-item"
      onClick={(event) => {
        if (haptic) triggerHaptic("selection");
        onClick?.(event);
      }}
      className={cn(
        menubarItemVariants({ variant: "default" }),
        "pe-8",
        className,
      )}
      {...props}
    >
      {children}
      <MenuPrimitive.RadioItemIndicator className="absolute end-2.5 flex items-center justify-center text-primary">
        <CircleIcon className="size-2.5" weight="fill" aria-hidden="true" />
      </MenuPrimitive.RadioItemIndicator>
    </MenuPrimitive.RadioItem>
  );
}

type MenubarGroupProps = MenuPrimitive.Group.Props;

function MenubarGroup(props: MenubarGroupProps) {
  return <MenuPrimitive.Group data-slot="menubar-group" {...props} />;
}

type MenubarLabelProps = MenuPrimitive.GroupLabel.Props & {
  /** Adds leading inline padding to align with inset items */
  inset?: boolean;
};

/** Group heading for menubar items. Must be rendered inside `MenubarGroup`. */
function MenubarLabel({
  className,
  inset = false,
  ...props
}: MenubarLabelProps) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="menubar-label"
      data-inset={inset ? "true" : undefined}
      className={cn(
        "px-2.5 py-1.5 text-footnote text-muted-foreground",
        inset && "ps-8",
        className,
      )}
      {...props}
    />
  );
}

type MenubarSeparatorProps = MenuPrimitive.Separator.Props;

function MenubarSeparator({ className, ...props }: MenubarSeparatorProps) {
  return (
    <MenuPrimitive.Separator
      data-slot="menubar-separator"
      className={cn("mx-2 my-1 h-px bg-foreground/12", className)}
      {...props}
    />
  );
}

type MenubarShortcutProps = ComponentProps<"span">;

function MenubarShortcut({
  className,
  dir = "ltr",
  ...props
}: MenubarShortcutProps) {
  return (
    <span
      data-slot="menubar-shortcut"
      dir={dir}
      className={cn("ms-auto text-footnote text-muted-foreground", className)}
      {...props}
    />
  );
}

type MenubarSubProps = MenuPrimitive.SubmenuRoot.Props;

function MenubarSub(props: MenubarSubProps) {
  return <MenuPrimitive.SubmenuRoot data-slot="menubar-sub" {...props} />;
}

type MenubarSubTriggerProps = MenuPrimitive.SubmenuTrigger.Props & {
  /** Adds leading inline padding to align with inset items */
  inset?: boolean;
  /** Whether to trigger tactile haptic vibration on interaction. Defaults to true. */
  haptic?: boolean;
};

function MenubarSubTrigger({
  className,
  children,
  inset = false,
  haptic = true,
  onClick,
  ...props
}: MenubarSubTriggerProps) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="menubar-sub-trigger"
      data-inset={inset ? "true" : undefined}
      onClick={(event) => {
        if (haptic) triggerHaptic("selection");
        onClick?.(event);
      }}
      className={cn(
        menubarItemVariants({ variant: "default" }),
        "data-popup-open:bg-primary/10 data-popup-open:text-primary",
        inset && "ps-8",
        className,
      )}
      {...props}
    >
      {children}
      <CaretRightIcon
        className="ms-auto size-4 text-muted-foreground rtl:rotate-180"
        aria-hidden="true"
      />
    </MenuPrimitive.SubmenuTrigger>
  );
}

type MenubarSubContentProps = MenuPrimitive.Popup.Props &
  VariantProps<typeof menubarContentVariants> &
  Pick<
    MenuPrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "collisionPadding"
  >;

function MenubarSubContent({
  className,
  variant = "glass",
  sideOffset = 6,
  collisionPadding = 12,
  ...props
}: MenubarSubContentProps) {
  const resolvedVariant = variant ?? "glass";

  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        className="z-50"
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
      >
        <MenuPrimitive.Popup
          data-slot="menubar-sub-content"
          data-variant={resolvedVariant}
          className={cn(
            menubarContentVariants({ variant: resolvedVariant }),
            className,
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

export {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarGroup,
  MenubarItem,
  MenubarLabel,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
  menubarContentVariants,
  menubarItemVariants,
  menubarTriggerVariants,
  menubarVariants,
};
export type {
  MenubarCheckboxItemProps,
  MenubarContentProps,
  MenubarGroupProps,
  MenubarItemProps,
  MenubarLabelProps,
  MenubarMenuProps,
  MenubarProps,
  MenubarRadioGroupProps,
  MenubarRadioItemProps,
  MenubarSeparatorProps,
  MenubarShortcutProps,
  MenubarSubContentProps,
  MenubarSubProps,
  MenubarSubTriggerProps,
  MenubarTriggerProps,
};
