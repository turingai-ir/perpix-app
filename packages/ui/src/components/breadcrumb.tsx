import type { ComponentProps, MouseEvent } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { CaretRightIcon, DotsThreeIcon } from "@phosphor-icons/react";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { cn } from "@perpix/ui/lib/utils";

const breadcrumbVariants = cva(
  "max-w-full forced-colors:border-[CanvasText]",
  {
    variants: {
      variant: {
        plain: "bg-transparent",
        solid:
          "inline-flex rounded-card bg-card px-3 py-1.5 shadow-raised forced-colors:border",
        glass:
          "glass inline-flex rounded-card px-3 py-1.5 forced-colors:border",
      },
      size: {
        sm: "text-caption",
        default: "text-footnote",
      },
    },
    defaultVariants: {
      variant: "plain",
      size: "default",
    },
  },
);

type BreadcrumbProps = ComponentProps<"nav"> &
  VariantProps<typeof breadcrumbVariants> & {
    /** Localized accessible label applied to `aria-label` on the `<nav>` landmark */
    label?: string;
  };

/**
 * Semantic breadcrumb navigation landmark with `plain`, `solid`, and `glass` surfaces.
 */
function Breadcrumb({
  className,
  variant = "plain",
  size = "default",
  label,
  "aria-label": ariaLabel,
  ...props
}: BreadcrumbProps) {
  const resolvedVariant = variant ?? "plain";

  return (
    <nav
      data-slot="breadcrumb"
      data-variant={resolvedVariant}
      aria-label={ariaLabel ?? label}
      className={cn(
        breadcrumbVariants({ variant: resolvedVariant, size }),
        className,
      )}
      {...props}
    />
  );
}

type BreadcrumbListProps = ComponentProps<"ol">;

function BreadcrumbList({ className, ...props }: BreadcrumbListProps) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        "flex flex-wrap items-center gap-1.5 break-words text-muted-foreground sm:gap-2",
        className,
      )}
      {...props}
    />
  );
}

type BreadcrumbItemProps = ComponentProps<"li">;

function BreadcrumbItem({ className, ...props }: BreadcrumbItemProps) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn("inline-flex items-center gap-1.5", className)}
      {...props}
    />
  );
}

type BreadcrumbLinkProps = useRender.ComponentProps<"a"> & {
  /** Disables interaction and navigation cleanly with `aria-disabled` */
  disabled?: boolean;
  /** Triggers light tactile haptic feedback on click */
  haptic?: boolean;
};

/**
 * Breadcrumb navigation link supporting React Router composition via Base UI `render` prop.
 */
function BreadcrumbLink({
  className,
  disabled = false,
  haptic = false,
  render,
  href,
  tabIndex,
  onClick,
  ...props
}: BreadcrumbLinkProps) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (disabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (haptic) {
      triggerHaptic("light");
    }
    onClick?.(event);
  };

  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        "data-slot": "breadcrumb-link",
        "data-disabled": disabled ? "true" : undefined,
        "aria-disabled": disabled ? "true" : undefined,
        href: disabled ? undefined : href,
        tabIndex: disabled ? -1 : tabIndex,
        onClick: handleClick,
        className: cn(
          "relative inline-flex items-center rounded-control text-muted-foreground transition-colors duration-(--duration-tap) ease-(--ease-spring) hover:text-foreground focus-ring motion-reduce:transition-none pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-11 pointer-coarse:before:min-w-11 forced-colors:text-[LinkText]",
          disabled && "pointer-events-none opacity-45",
          className,
        ),
      } as useRender.ComponentProps<"a">,
      props,
    ),
  });
}

type BreadcrumbPageProps = ComponentProps<"span">;

function BreadcrumbPage({ className, ...props }: BreadcrumbPageProps) {
  return (
    <span
      data-slot="breadcrumb-page"
      role="link"
      aria-disabled="true"
      aria-current="page"
      className={cn(
        "font-medium text-foreground forced-colors:text-[CanvasText]",
        className,
      )}
      {...props}
    />
  );
}

type BreadcrumbSeparatorProps = ComponentProps<"li">;

function BreadcrumbSeparator({
  children,
  className,
  ...props
}: BreadcrumbSeparatorProps) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn(
        "inline-flex items-center text-muted-foreground/70 [&>svg]:size-3.5",
        className,
      )}
      {...props}
    >
      {children ?? (
        <CaretRightIcon className="rtl:rotate-180" aria-hidden="true" />
      )}
    </li>
  );
}

type BreadcrumbEllipsisProps = ComponentProps<"span"> & {
  /** Localized accessible label for screen readers */
  label?: string;
};

function BreadcrumbEllipsis({
  className,
  label,
  ...props
}: BreadcrumbEllipsisProps) {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      className={cn(
        "inline-flex size-7 items-center justify-center rounded-control text-muted-foreground",
        className,
      )}
      {...props}
    >
      <DotsThreeIcon className="size-4" aria-hidden="true" />
      {label ? <span className="sr-only">{label}</span> : null}
    </span>
  );
}

export {
  Breadcrumb,
  BreadcrumbEllipsis,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  breadcrumbVariants,
};
export type {
  BreadcrumbEllipsisProps,
  BreadcrumbItemProps,
  BreadcrumbLinkProps,
  BreadcrumbListProps,
  BreadcrumbPageProps,
  BreadcrumbProps,
  BreadcrumbSeparatorProps,
};
