import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { cn } from "@perpix/ui/lib/utils";

export type BottomNavigationLabelMode = "always" | "active" | "never";
export type BottomNavigationVariant = NonNullable<
  VariantProps<typeof bottomNavigationVariants>["variant"]
>;
export type BottomNavigationSize = NonNullable<
  VariantProps<typeof bottomNavigationListVariants>["size"]
>;

interface BottomNavigationContextValue {
  value?: string;
  onSelect: (value: string) => void;
  showLabels: BottomNavigationLabelMode;
  variant: BottomNavigationVariant;
  size: BottomNavigationSize;
  disabled: boolean;
}

const BottomNavigationContext =
  createContext<BottomNavigationContextValue | null>(null);

const bottomNavigationVariants = cva(
  "z-40 mx-auto flex w-full max-w-md items-stretch justify-center transition-[background-color,box-shadow,transform] duration-(--duration-press) ease-(--ease-spring) motion-reduce:transition-none forced-colors:border forced-colors:border-[CanvasText]",
  {
    variants: {
      variant: {
        glass: "glass rounded-full shadow-overlay",
        flat: "glass-flat rounded-full shadow-overlay",
        solid:
          "rounded-full bg-card text-card-foreground shadow-raised",
        docked:
          "glass max-w-none rounded-t-panel rounded-b-none border-b-0 px-2 pb-[max(env(safe-area-inset-bottom,0px),0.25rem)] shadow-overlay",
      },
      size: {
        xs: "p-0",
        sm: "p-0",
        default: "p-0.5",
        lg: "p-0.5",
      },
      position: {
        static: "relative",
        sticky: "sticky bottom-3",
        fixed: "fixed inset-x-0 bottom-3 px-3",
      },
    },
    compoundVariants: [
      {
        variant: "docked",
        size: "xs",
        className: "px-0.5 pt-0",
      },
      {
        variant: "docked",
        size: "sm",
        className: "px-0.5 pt-0",
      },
      {
        variant: "docked",
        size: "default",
        className: "px-1 pt-0.5",
      },
      {
        variant: "docked",
        size: "lg",
        className: "px-1.5 pt-0.5",
      },
      {
        variant: "docked",
        position: "sticky",
        className: "bottom-0",
      },
      {
        variant: "docked",
        position: "fixed",
        className: "bottom-0 px-2",
      },
    ],
    defaultVariants: {
      variant: "glass",
      size: "default",
      position: "static",
    },
  },
);

const bottomNavigationListVariants = cva(
  "relative flex w-full items-stretch justify-center gap-0",
  {
    variants: {
      size: {
        xs: "h-9 pointer-coarse:min-h-11",
        sm: "h-10 pointer-coarse:min-h-11",
        default: "h-12",
        lg: "h-14",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

const ICON_SIZE_CLASSES: Record<BottomNavigationSize, string> = {
  xs: "text-footnote [&>svg]:size-3.5",
  sm: "text-headline [&>svg]:size-4",
  default: "text-title-3 [&>svg]:size-4.5",
  lg: "text-title-2 [&>svg]:size-5.5",
};

const ICON_FONT_SIZE: Record<BottomNavigationSize, string> = {
  xs: "var(--text-footnote)",
  sm: "var(--text-headline)",
  default: "var(--text-title-3)",
  lg: "var(--text-title-2)",
};

type BottomNavigationProps = ComponentProps<"nav"> &
  VariantProps<typeof bottomNavigationVariants> &
  VariantProps<typeof bottomNavigationListVariants> & {
    /** Localized accessible label applied to `aria-label` on the `<nav>` landmark */
    label?: string;
    /** Controlled active item value */
    value?: string;
    /** Uncontrolled initial active item value */
    defaultValue?: string;
    /** Callback fired when active item changes */
    onValueChange?: (value: string) => void;
    /** Controls visibility of item labels (`"always"`, `"active"`, or `"never"`) */
    showLabels?: BottomNavigationLabelMode;
    /** Disables all items inside the bar */
    disabled?: boolean;
  };

/**
 * Compact mobile bottom navigation bar with Liquid Glass surfaces, size variants,
 * safe-area insets, a Tabs-style sliding active indicator pill, and React Router `render` support.
 */
function BottomNavigation({
  className,
  variant = "glass",
  position = "static",
  size = "default",
  label,
  "aria-label": ariaLabel,
  value: controlledValue,
  defaultValue,
  onValueChange,
  showLabels = "always",
  disabled = false,
  children,
  ...props
}: BottomNavigationProps) {
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const resolvedVariant = variant ?? "glass";
  const resolvedPosition = position ?? "static";
  const resolvedSize = size ?? "default";
  const activeValue = controlledValue ?? uncontrolledValue;

  const onSelect = useCallback(
    (nextValue: string) => {
      if (disabled) return;
      if (controlledValue === undefined) {
        setUncontrolledValue(nextValue);
      }
      onValueChange?.(nextValue);
    },
    [controlledValue, disabled, onValueChange],
  );

  const contextValue = useMemo<BottomNavigationContextValue>(
    () => ({
      value: activeValue,
      onSelect,
      showLabels,
      variant: resolvedVariant,
      size: resolvedSize,
      disabled,
    }),
    [
      activeValue,
      onSelect,
      showLabels,
      resolvedVariant,
      resolvedSize,
      disabled,
    ],
  );

  return (
    <BottomNavigationContext.Provider value={contextValue}>
      <nav
        data-slot="bottom-navigation"
        data-variant={resolvedVariant}
        data-position={resolvedPosition}
        data-size={resolvedSize}
        data-disabled={disabled ? "true" : undefined}
        aria-label={ariaLabel ?? label}
        className={cn(
          bottomNavigationVariants({
            variant: resolvedVariant,
            size: resolvedSize,
            position: resolvedPosition,
          }),
          className,
        )}
        {...props}
      >
        {children}
      </nav>
    </BottomNavigationContext.Provider>
  );
}

type BottomNavigationListProps = ComponentProps<"div"> & {
  /** Renders the sliding active pill background behind the selected item (default true) */
  indicator?: boolean;
};

function BottomNavigationList({
  className,
  indicator = true,
  children,
  ...props
}: BottomNavigationListProps) {
  const ctx = useContext(BottomNavigationContext);
  const listRef = useRef<HTMLDivElement>(null);
  const [pillRect, setPillRect] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);

  const size = ctx?.size ?? "default";
  const variant = ctx?.variant ?? "glass";
  const activeValue = ctx?.value;

  useLayoutEffect(() => {
    const listEl = listRef.current;
    if (!indicator || !listEl) {
      setPillRect(null);
      return;
    }

    const measure = () => {
      const activeItem = listEl.querySelector<HTMLElement>(
        '[data-slot="bottom-navigation-item"][data-active="true"]',
      );
      if (!activeItem) {
        setPillRect(null);
        return;
      }
      const listRect = listEl.getBoundingClientRect();
      const itemRect = activeItem.getBoundingClientRect();
      setPillRect({
        x: itemRect.left - listRect.left,
        y: itemRect.top - listRect.top,
        width: itemRect.width,
        height: itemRect.height,
      });
    };

    measure();

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(listEl);
    return () => observer.disconnect();
  }, [indicator, activeValue, size, variant, children]);

  return (
    <div
      ref={listRef}
      data-slot="bottom-navigation-list"
      className={cn(bottomNavigationListVariants({ size }), className)}
      {...props}
    >
      {indicator && pillRect ? (
        <span
          aria-hidden="true"
          data-slot="bottom-navigation-indicator"
          style={{
            top: 0,
            left: 0,
            transform: `translate3d(${pillRect.x}px, ${pillRect.y}px, 0)`,
            width: `${pillRect.width}px`,
            height: `${pillRect.height}px`,
          }}
          className={cn(
            "pointer-events-none absolute z-0 rounded-full transition-[transform,width,height,opacity] duration-(--duration-enter) ease-(--ease-spring) motion-reduce:transition-none forced-colors:border forced-colors:border-[Highlight]",
            variant === "solid" || variant === "docked"
              ? "bg-primary/14 dark:bg-primary/25"
              : "border border-glass-edge-light bg-card shadow-raised dark:bg-primary/22",
            variant === "docked" && "rounded-card",
          )}
        />
      ) : null}
      {children}
    </div>
  );
}

const bottomNavigationItemVariants = cva(
  "group/nav-item pressable focus-ring relative z-10 flex min-w-0 flex-1 cursor-default flex-col items-center justify-center rounded-full font-medium text-muted-foreground transition-[color,transform] duration-(--duration-tap) ease-(--ease-spring) select-none hover:text-foreground pointer-coarse:min-h-11 data-[active=true]:text-primary data-[active=true]:font-semibold dark:data-[active=true]:text-foreground data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-45 motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 forced-colors:data-[active=true]:text-[HighlightText]",
  {
    variants: {
      size: {
        xs: "min-h-9 gap-0 p-0 text-caption",
        sm: "min-h-10 gap-0 p-0 text-caption",
        default: "min-h-12 gap-0 p-0 text-caption",
        lg: "min-h-14 gap-0.5 p-0 text-footnote",
      },
      variant: {
        glass: "",
        flat: "",
        solid: "",
        docked: "rounded-card",
      },
    },
    defaultVariants: {
      size: "default",
      variant: "glass",
    },
  },
);

type BottomNavigationItemProps = Omit<useRender.ComponentProps<"button">, "value"> & {
  /** Unique identifier used when controlled/uncontrolled via `BottomNavigation` */
  value?: string;
  /** Explicit active state (useful when synchronized with React Router) */
  active?: boolean;
  /** Default icon rendered when inactive (or in both states if `activeIcon` is omitted) */
  icon?: ReactNode;
  /** Optional filled icon rendered when active */
  activeIcon?: ReactNode;
  /** Short item label */
  label?: ReactNode;
  /** Optional status dot rendered on the icon */
  dot?: boolean;
  /** Optional compact badge rendered over the icon corner */
  badge?: ReactNode;
  /** Disables this destination */
  disabled?: boolean;
  /** Triggers selection haptic feedback on press (defaults to true) */
  haptic?: boolean;
  /** Optional href when rendering as a standard link without `render` */
  href?: string;
};

/**
 * Individual destination inside `BottomNavigation`, composing with `<button>`, `<a>`,
 * or React Router `<NavLink>`/`<Link>` via Base UI `render` prop.
 */
function BottomNavigationItem({
  className,
  value,
  active,
  icon,
  activeIcon,
  label,
  dot = false,
  badge,
  disabled: itemDisabled = false,
  haptic = true,
  href,
  render,
  onClick,
  children,
  ...props
}: BottomNavigationItemProps) {
  const ctx = useContext(BottomNavigationContext);
  const variant = ctx?.variant ?? "glass";
  const size = ctx?.size ?? "default";
  const isDisabled = Boolean(ctx?.disabled || itemDisabled);
  const isActive =
    active ?? (value !== undefined && ctx?.value === value);
  const showLabels = ctx?.showLabels ?? "always";
  const labelContent = label ?? children;
  const shouldShowLabel =
    Boolean(labelContent) &&
    (showLabels === "always" || (showLabels === "active" && isActive));
  const renderedIcon = isActive && activeIcon ? activeIcon : icon;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (isDisabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (haptic) {
      triggerHaptic("selection");
    }
    if (value !== undefined) {
      ctx?.onSelect(value);
    }
    onClick?.(event);
  };

  return useRender({
    defaultTagName: href ? "a" : "button",
    render,
    props: mergeProps<"button">(
      {
        type: href || render ? undefined : "button",
        "data-slot": "bottom-navigation-item",
        "data-active": isActive ? "true" : undefined,
        "data-disabled": isDisabled ? "true" : undefined,
        "aria-current": isActive ? "page" : undefined,
        "aria-disabled": isDisabled ? "true" : undefined,
        tabIndex: isDisabled ? -1 : undefined,
        onClick: handleClick,
        ...(href && !isDisabled ? { href } : {}),
        className: cn(
          bottomNavigationItemVariants({ size, variant }),
          className,
        ),
        children: (
          <>
            {renderedIcon ? (
              <span
                data-slot="bottom-navigation-icon"
                style={{ fontSize: ICON_FONT_SIZE[size] }}
                className={cn(
                  "relative inline-flex shrink-0 items-center justify-center leading-none",
                  ICON_SIZE_CLASSES[size],
                )}
              >
                {renderedIcon}
                {dot ? (
                  <span
                    aria-hidden="true"
                    className="absolute -top-0.5 -end-0.5 size-2 rounded-full bg-destructive ring-2 ring-card"
                  />
                ) : null}
                {badge !== undefined ? (
                  <span className="absolute -top-1.5 -end-2.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-caption leading-none font-semibold text-destructive-foreground">
                    {badge}
                  </span>
                ) : null}
              </span>
            ) : null}
            {shouldShowLabel ? (
              <span
                className={cn(
                  "max-w-full truncate leading-tight",
                  isActive && "font-semibold",
                )}
              >
                {labelContent}
              </span>
            ) : null}
          </>
        ),
      } as useRender.ComponentProps<"button">,
      props,
    ),
  });
}

export {
  BottomNavigation,
  BottomNavigationItem,
  BottomNavigationList,
  bottomNavigationItemVariants,
  bottomNavigationListVariants,
  bottomNavigationVariants,
};
export type {
  BottomNavigationItemProps,
  BottomNavigationListProps,
  BottomNavigationProps,
};
