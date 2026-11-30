import type { ComponentProps, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@perpix/ui/lib/utils";

const badgeVariants = cva(
  "inline-flex shrink-0 align-middle items-center justify-center gap-1.5 font-medium whitespace-nowrap select-none forced-colors:border forced-colors:border-[CanvasText] [&_svg]:size-3.5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-muted text-foreground",
        glass: "glass text-foreground",
        tinted: "glass-tinted",
        brand: "glass-brand",
        info: "border border-info/25 bg-info/15 text-info",
        success: "glass-tinted glass-tint-success",
        warning: "border border-warning/25 bg-warning/15 text-warning",
        destructive: "glass-tinted glass-tint-destructive",
        outline: "border border-border bg-transparent text-foreground",
        subtle: "glass-subtle text-muted-foreground",
      },
      shape: {
        rounded: "rounded-control",
        pill: "rounded-full",
      },
      size: {
        xs: "px-1.5 py-0 text-caption leading-snug",
        sm: "px-2 py-0.5 text-caption",
        default: "px-2.5 py-0.5 text-footnote",
      },
    },
    defaultVariants: {
      variant: "glass",
      shape: "pill",
      size: "default",
    },
  },
);

const COUNT_SIZE_CLASSES: Record<
  NonNullable<VariantProps<typeof badgeVariants>["size"]>,
  string
> = {
  xs: "h-4.5 min-w-4.5 px-1 py-0 text-caption leading-none",
  sm: "h-5 min-w-5 px-1.5 py-0 text-caption leading-none",
  default: "h-6 min-w-6 px-2 py-0 text-footnote leading-none",
};

const DOT_ONLY_SIZE_CLASSES: Record<
  NonNullable<VariantProps<typeof badgeVariants>["size"]>,
  string
> = {
  xs: "size-2.5",
  sm: "size-3",
  default: "size-3.5",
};

type DotVariant =
  | "default"
  | "info"
  | "success"
  | "destructive"
  | "warning"
  | "brand";

const dotClasses: Record<DotVariant, string> = {
  default: "bg-current/75",
  info: "bg-info",
  success: "bg-success",
  destructive: "bg-destructive",
  warning: "bg-warning",
  brand: "bg-primary",
};

/**
 * Formats a count with localized numerals and overflow handling (e.g. 100 -> "+۹۹").
 */
function formatBadgeCount(
  count: number,
  overflowCount = 99,
  locale = "fa-IR",
): string {
  if (count > overflowCount) {
    const formattedMax = overflowCount.toLocaleString(locale);
    return `+${formattedMax}`;
  }
  return count.toLocaleString(locale);
}

type BadgeProps = ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    /** Shows a compact status indicator dot before the label */
    dot?: boolean;
    /** Color/variant of the status dot (defaults to `"default"`) */
    dotVariant?: DotVariant;
    /** Adds a subtle pulse animation to the status dot */
    pulse?: boolean;
    /** Adds a live radar ping ring around the status dot */
    ping?: boolean;
    /** Leading icon slot */
    startIcon?: ReactNode;
    /** Trailing icon slot */
    endIcon?: ReactNode;
    /** Numeric count with localized numerals and overflow handling */
    count?: number;
    /** Whether to render when `count` is 0 (defaults to true) */
    showZero?: boolean;
    /** Maximum count before displaying overflow indicator (defaults to 99) */
    overflowCount?: number;
    /** Locale used to format numeric count (defaults to `"fa-IR"`) */
    locale?: string;
  };

/**
 * Compact, non-interactive status and count indicator for cards, rows, avatars, and tabs.
 * For interactive, selectable, or deletable tags, use `Chip`.
 */
function Badge({
  className,
  variant = "glass",
  shape = "pill",
  size = "default",
  dot = false,
  dotVariant = "default",
  pulse = false,
  ping = false,
  startIcon,
  endIcon,
  count,
  showZero = true,
  overflowCount = 99,
  locale = "fa-IR",
  children,
  ...props
}: BadgeProps) {
  if (count === 0 && !showZero) {
    return null;
  }

  const resolvedVariant = variant ?? "glass";
  const resolvedSize = size ?? "default";
  const isDotOnly = Boolean(
    dot && count === undefined && !children && !startIcon && !endIcon,
  );
  const isCountOnly = count !== undefined && !dot && !startIcon && !endIcon;
  const shouldPulse =
    pulse || (!ping && (dotVariant === "success" || dotVariant === "brand"));

  if (isDotOnly) {
    return (
      <span
        data-slot="badge"
        data-variant={resolvedVariant}
        data-dot-only="true"
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center rounded-full ring-2 ring-card",
          DOT_ONLY_SIZE_CLASSES[resolvedSize],
          className,
        )}
        {...props}
      >
        {ping ? (
          <span
            aria-hidden="true"
            className={cn(
              "absolute inset-0 rounded-full opacity-75 animate-ping motion-reduce:animate-none",
              dotClasses[dotVariant],
            )}
          />
        ) : null}
        <span
          aria-hidden="true"
          className={cn(
            "relative size-full rounded-full",
            dotClasses[dotVariant],
            shouldPulse && "animate-pulse motion-reduce:animate-none",
          )}
        />
      </span>
    );
  }

  return (
    <span
      data-slot="badge"
      data-variant={resolvedVariant}
      className={cn(
        badgeVariants({ variant: resolvedVariant, shape, size: resolvedSize }),
        isCountOnly && COUNT_SIZE_CLASSES[resolvedSize],
        className,
      )}
      {...props}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className="relative inline-flex size-1.5 shrink-0 items-center justify-center"
        >
          {ping ? (
            <span
              className={cn(
                "absolute inset-0 rounded-full opacity-75 animate-ping motion-reduce:animate-none",
                dotClasses[dotVariant],
              )}
            />
          ) : null}
          <span
            className={cn(
              "relative size-1.5 rounded-full",
              dotClasses[dotVariant],
              shouldPulse && "animate-pulse motion-reduce:animate-none",
            )}
          />
        </span>
      ) : null}
      {startIcon}
      {count !== undefined ? (
        <span className="tabular-nums">
          {formatBadgeCount(count, overflowCount, locale)}
        </span>
      ) : (
        children
      )}
      {endIcon}
    </span>
  );
}

type BadgeAnchorPlacement =
  | "top-end"
  | "top-start"
  | "bottom-end"
  | "bottom-start";

type BadgeAnchorOverlap = "rectangular" | "circular";

const RECTANGULAR_PLACEMENT: Record<BadgeAnchorPlacement, string> = {
  "top-end":
    "top-0 end-0 translate-x-1/3 -translate-y-1/3 rtl:-translate-x-1/3",
  "top-start":
    "top-0 start-0 -translate-x-1/3 -translate-y-1/3 rtl:translate-x-1/3",
  "bottom-end":
    "bottom-0 end-0 translate-x-1/3 translate-y-1/3 rtl:-translate-x-1/3",
  "bottom-start":
    "bottom-0 start-0 -translate-x-1/3 translate-y-1/3 rtl:translate-x-1/3",
};

const CIRCULAR_PLACEMENT: Record<BadgeAnchorPlacement, string> = {
  "top-end": "top-0.5 end-0.5",
  "top-start": "top-0.5 start-0.5",
  "bottom-end": "bottom-0.5 end-0.5",
  "bottom-start": "bottom-0.5 start-0.5",
};

type BadgeAnchorProps = ComponentProps<"div"> & {
  /** Badge element (or count/dot) anchored to the corner of `children` */
  badge: ReactNode;
  /** Logical corner placement (defaults to `"top-end"`) */
  placement?: BadgeAnchorPlacement;
  /** Shape of the wrapped element so circular avatars keep the badge on the rim */
  overlap?: BadgeAnchorOverlap;
};

/**
 * Anchors a `Badge` to the logical corner of an icon, button, or avatar.
 */
function BadgeAnchor({
  className,
  badge,
  placement = "top-end",
  overlap = "rectangular",
  children,
  ...props
}: BadgeAnchorProps) {
  const placementClass =
    overlap === "circular"
      ? CIRCULAR_PLACEMENT[placement]
      : RECTANGULAR_PLACEMENT[placement];

  return (
    <div
      data-slot="badge-anchor"
      className={cn("relative inline-flex shrink-0", className)}
      {...props}
    >
      {children}
      {badge ? (
        <span
          data-slot="badge-anchor-slot"
          className={cn(
            "pointer-events-none absolute z-10 inline-flex",
            placementClass,
          )}
        >
          {badge}
        </span>
      ) : null}
    </div>
  );
}

export { Badge, BadgeAnchor, badgeVariants, formatBadgeCount };
export type {
  BadgeAnchorOverlap,
  BadgeAnchorPlacement,
  BadgeAnchorProps,
  BadgeProps,
  DotVariant,
};
