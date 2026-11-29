import type { ComponentProps, KeyboardEvent, MouseEventHandler } from "react";
import { XIcon } from "@phosphor-icons/react";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { cn } from "@perpix/ui/lib/utils";

const badgeVariants = cva(
  "inline-flex shrink-0 align-middle items-center gap-1.5 font-medium whitespace-nowrap transition-colors select-none forced-colors:border forced-colors:border-[ButtonText] [&_svg]:size-3.5 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        glass: "glass text-foreground",
        tinted: "glass-tinted",
        brand: "glass-brand",
        success: "glass-tinted glass-tint-success",
        destructive: "glass-tinted glass-tint-destructive",
        outline: "glass-outline text-foreground",
        subtle: "glass-subtle text-muted-foreground",
      },
      shape: {
        rounded: "rounded-control",
        pill: "rounded-full",
      },
      size: {
        sm: "px-2 py-0.5 text-caption",
        default: "px-2.5 py-1 text-footnote",
        lg: "px-3 py-1.5 text-body",
      },
    },
    defaultVariants: {
      variant: "glass",
      shape: "pill",
      size: "default",
    },
  },
);

type DotVariant = "default" | "success" | "destructive" | "warning" | "brand";

const dotClasses: Record<DotVariant, string> = {
  default: "bg-current/75",
  success: "bg-success animate-pulse motion-reduce:animate-none",
  destructive: "bg-destructive",
  warning: "bg-warning",
  brand: "bg-primary animate-pulse motion-reduce:animate-none",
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

type BadgeProps = Omit<ComponentProps<"span">, "onClick"> &
  VariantProps<typeof badgeVariants> & {
    /** Whether to show a status indicator dot before the content. */
    dot?: boolean;
    /** Color/variant of the status dot. Defaults to "default". */
    dotVariant?: DotVariant;
    /** Optional numeric count badge (e.g. unread count). Formats with localized numerals and overflow. */
    count?: number;
    /** Max count before displaying overflow indicator. Defaults to 99. */
    overflowCount?: number;
    /** Locale used to format numeric count. Defaults to "fa-IR". */
    locale?: string;
    /** Whether the badge can be removed/dismissed. Displays an X button. */
    removable?: boolean;
    /** Callback when the remove button is clicked. */
    onRemove?: () => void;
    /** Accessible label for the remove button. Defaults to "حذف". */
    removeLabel?: string;
    /** Interactive pressable chip styling with keyboard activation and focus ring. */
    interactive?: boolean;
    /** Disabled state when interactive. */
    disabled?: boolean;
    /** Click handler supporting both span and interactive button modes. */
    onClick?: MouseEventHandler<HTMLElement>;
  };

function Badge({
  className,
  variant = "glass",
  shape = "pill",
  size = "default",
  dot,
  dotVariant = "default",
  count,
  overflowCount = 99,
  locale = "fa-IR",
  removable,
  onRemove,
  removeLabel = "حذف",
  interactive,
  disabled,
  onClick,
  onKeyDown,
  children,
  ...props
}: BadgeProps) {
  const resolvedVariant = variant ?? "glass";
  const isButtonElement = Boolean(interactive && !removable);

  const sharedClassName = cn(
    badgeVariants({ variant: resolvedVariant, shape, size }),
    interactive &&
      "cursor-pointer pressable focus-ring outline-none hover:brightness-110 active:scale-95 pointer-coarse:min-h-11 disabled:pointer-events-none disabled:opacity-45",
    removable && "pe-1.5",
    className,
  );

  const content = (
    <>
      {dot ? (
        <span
          data-slot="badge-dot"
          aria-hidden="true"
          className={cn(
            "size-1.5 shrink-0 rounded-full",
            dotClasses[dotVariant],
          )}
        />
      ) : null}
      {children}
      {count !== undefined ? (
        <span
          data-slot="badge-count"
          className={cn("tabular-nums", children && "ms-1")}
        >
          {formatBadgeCount(count, overflowCount, locale)}
        </span>
      ) : null}
      {removable ? (
        <button
          type="button"
          aria-label={removeLabel}
          onClick={(e) => {
            e.stopPropagation();
            triggerHaptic("selection");
            onRemove?.();
          }}
          className="relative ms-0.5 -me-0.5 inline-flex size-4 items-center justify-center rounded-full opacity-70 transition-[opacity,background-color] duration-(--duration-press) outline-none motion-reduce:transition-none hover:bg-foreground/15 hover:opacity-100 focus-ring pointer-coarse:before:absolute pointer-coarse:before:-inset-2.5 pointer-coarse:before:min-h-11 pointer-coarse:before:min-w-11"
        >
          <XIcon aria-hidden="true" className="size-3" />
        </button>
      ) : null}
    </>
  );

  if (isButtonElement) {
    return (
      <button
        type="button"
        disabled={disabled}
        data-slot="badge"
        data-variant={resolvedVariant}
        onClick={(e) => {
          triggerHaptic("selection");
          onClick?.(e);
        }}
        className={sharedClassName}
        {...(props as ComponentProps<"button">)}
      >
        {content}
      </button>
    );
  }

  const handleSpanKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
    onKeyDown?.(e);
    if (
      interactive &&
      !disabled &&
      e.target === e.currentTarget &&
      (e.key === "Enter" || e.key === " ")
    ) {
      e.preventDefault();
      e.currentTarget.click();
    }
  };

  return (
    <span
      data-slot="badge"
      data-variant={resolvedVariant}
      role={interactive ? "button" : undefined}
      tabIndex={interactive && !disabled ? 0 : undefined}
      aria-disabled={interactive && disabled ? true : undefined}
      onClick={
        interactive
          ? (e) => {
              if (disabled) return;
              triggerHaptic("selection");
              onClick?.(e);
            }
          : onClick
      }
      onKeyDown={interactive ? handleSpanKeyDown : onKeyDown}
      className={sharedClassName}
      {...props}
    >
      {content}
    </span>
  );
}

export {
  Badge,
  badgeVariants,
  formatBadgeCount,
  type BadgeProps,
  type DotVariant,
};
