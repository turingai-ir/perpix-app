import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@perpix/ui/lib/utils";

const skeletonVariants = cva(
  "relative overflow-hidden transition-colors select-none forced-colors:border forced-colors:border-[GrayText]",
  {
    variants: {
      variant: {
        glass:
          "border border-foreground/10 bg-foreground/12 dark:border-glass-edge-light dark:bg-foreground/15",
        subtle: "bg-foreground/8 dark:bg-foreground/10",
        card: "border border-foreground/10 bg-muted shadow-raised",
        tinted: "border border-primary/25 bg-primary/15 dark:bg-primary/22",
      },
      shape: {
        rounded: "rounded-control",
        card: "rounded-card",
        pill: "rounded-full",
        text: "h-4 rounded-control",
      },
      animation: {
        shimmer:
          "after:pointer-events-none after:absolute after:inset-y-0 after:w-full after:animate-shimmer after:bg-linear-to-r after:from-transparent after:via-night-foreground/65 after:to-transparent motion-reduce:after:animate-none rtl:after:bg-linear-to-l dark:after:via-night-foreground/18 [[data-fx=lite]_&]:after:animate-none",
        pulse:
          "animate-pulse motion-reduce:animate-none [[data-fx=lite]_&]:animate-none",
        none: "animate-none",
      },
    },
    defaultVariants: {
      variant: "glass",
      shape: "rounded",
      animation: "shimmer",
    },
  },
);

type SkeletonProps = ComponentProps<"div"> &
  VariantProps<typeof skeletonVariants>;

/**
 * Skeleton placeholder displaying simulated content layout during data fetching.
 */
function Skeleton({
  className,
  variant = "glass",
  shape = "rounded",
  animation = "shimmer",
  ...props
}: SkeletonProps) {
  const resolvedVariant = variant ?? "glass";
  const resolvedShape = shape ?? "rounded";

  return (
    <div
      data-slot="skeleton"
      data-variant={resolvedVariant}
      data-shape={resolvedShape}
      aria-hidden="true"
      className={cn(
        skeletonVariants({
          variant: resolvedVariant,
          shape: resolvedShape,
          animation,
        }),
        className,
      )}
      {...props}
    />
  );
}

type SkeletonTextProps = ComponentProps<"div"> & {
  /** Number of text lines to generate (default 3) */
  lines?: number;
  /** Gap between text lines (default gap-2) */
  gap?: string;
  /** Skeleton variant to apply */
  variant?: VariantProps<typeof skeletonVariants>["variant"];
  /** Animation mode (default shimmer) */
  animation?: VariantProps<typeof skeletonVariants>["animation"];
};

/**
 * Convenience helper rendering multi-line skeleton text with staggered natural line widths.
 */
function SkeletonText({
  lines = 3,
  gap = "gap-2",
  variant = "glass",
  animation = "shimmer",
  className,
  ...props
}: SkeletonTextProps) {
  const lineArray = Array.from({ length: Math.max(1, lines) });

  return (
    <div
      data-slot="skeleton-text"
      className={cn("flex w-full flex-col", gap, className)}
      {...props}
    >
      {lineArray.map((_, idx) => {
        const isLast = idx === lineArray.length - 1;
        const widthClass =
          isLast && lineArray.length > 1
            ? "w-3/5"
            : idx % 2 === 1
              ? "w-4/5"
              : "w-full";

        return (
          <Skeleton
            key={idx}
            shape="text"
            variant={variant}
            animation={animation}
            className={widthClass}
          />
        );
      })}
    </div>
  );
}

export {
  Skeleton,
  SkeletonText,
  skeletonVariants,
  type SkeletonProps,
  type SkeletonTextProps,
};
