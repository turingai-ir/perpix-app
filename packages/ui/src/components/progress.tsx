import { createContext, useContext, useMemo } from "react";
import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@perpix/ui/lib/utils";

type ProgressContextValue = {
  variant?: VariantProps<typeof progressTrackVariants>["variant"];
  size?: VariantProps<typeof progressTrackVariants>["size"];
  shape?: VariantProps<typeof progressTrackVariants>["shape"];
};

const ProgressContext = createContext<ProgressContextValue>({
  variant: "brand",
  size: "default",
  shape: "pill",
});

const progressTrackVariants = cva(
  "relative w-full overflow-hidden border transition-colors forced-colors:border-[ButtonText]",
  {
    variants: {
      variant: {
        brand: "border-primary/25 bg-primary/12 dark:bg-primary/20",
        tinted: "border-primary/25 bg-primary/12 dark:bg-primary/20",
        glass: "border-foreground/20 bg-foreground/15",
        success: "border-success/25 bg-success/12 dark:bg-success/20",
        warning: "border-warning/25 bg-warning/15 dark:bg-warning/20",
        destructive:
          "border-destructive/25 bg-destructive/12 dark:bg-destructive/20",
        accent:
          "border-accent-violet/25 bg-accent-violet/12 dark:bg-accent-violet/20",
      },
      size: {
        xs: "h-1 border-0",
        sm: "h-2",
        default: "h-3",
        lg: "h-4",
      },
      shape: {
        rounded: "rounded-control",
        pill: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "brand",
      size: "default",
      shape: "pill",
    },
  },
);

const progressVariants = progressTrackVariants;

const progressIndicatorVariants = cva(
  "relative h-full shadow-raised transition-[width,transform] duration-(--duration-enter) ease-(--ease-enter) data-indeterminate:w-full data-indeterminate:origin-left rtl:data-indeterminate:origin-right data-indeterminate:animate-indeterminate-progress motion-reduce:transition-none motion-reduce:data-indeterminate:w-2/5 motion-reduce:data-indeterminate:animate-none forced-colors:bg-[Highlight]",
  {
    variants: {
      variant: {
        brand:
          "bg-linear-to-r from-magenta-brand via-violet-brand to-cyan-brand rtl:bg-linear-to-l",
        tinted:
          "bg-linear-to-r from-violet-brand via-primary to-accent-violet rtl:bg-linear-to-l",
        glass:
          "bg-linear-to-r from-foreground/75 via-foreground to-foreground/85 rtl:bg-linear-to-l",
        success:
          "bg-linear-to-r from-accent-teal via-success to-accent-emerald rtl:bg-linear-to-l",
        warning:
          "bg-linear-to-r from-accent-orange via-warning to-accent-gold rtl:bg-linear-to-l",
        destructive:
          "bg-linear-to-r from-destructive via-accent-rose to-accent-pink rtl:bg-linear-to-l",
        accent:
          "bg-linear-to-r from-accent-violet via-accent-blue to-accent-sky rtl:bg-linear-to-l",
      },
      shape: {
        rounded: "rounded-control",
        pill: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "brand",
      shape: "pill",
    },
  },
);

type ProgressProps = Omit<ProgressPrimitive.Root.Props, "value"> &
  VariantProps<typeof progressTrackVariants> & {
    /**
     * The current value. The component is indeterminate when value is `null` or omitted.
     * @default null
     */
    value?: number | null;
    /** Optional class name for the indicator element when using standalone Progress. */
    indicatorClassName?: string;
    /** Accessible value text used when value is null (indeterminate). Defaults to "در حال پردازش". */
    indeterminateLabel?: string;
  };

/**
 * Root container for progress bar displaying task completion status.
 * Can be used as a standalone self-contained progress bar, or with compound parts:
 * `ProgressTrack`, `ProgressIndicator`, `ProgressLabel`, `ProgressValue`.
 */
function Progress({
  className,
  children,
  variant = "brand",
  size = "default",
  shape = "pill",
  locale = "fa-IR",
  value = null,
  indicatorClassName,
  indeterminateLabel = "در حال پردازش",
  getAriaValueText,
  ...props
}: ProgressProps) {
  const resolvedVariant = variant ?? "brand";
  const resolvedSize = size ?? "default";
  const resolvedShape = shape ?? "pill";

  const contextValue = useMemo(
    () => ({
      variant: resolvedVariant,
      size: resolvedSize,
      shape: resolvedShape,
    }),
    [resolvedVariant, resolvedSize, resolvedShape],
  );

  const resolvedGetAriaValueText: ProgressPrimitive.Root.Props["getAriaValueText"] =
    getAriaValueText ??
    ((formattedValue, currentValue) =>
      currentValue === null ? indeterminateLabel : formattedValue);

  return (
    <ProgressPrimitive.Root
      value={value}
      data-slot="progress"
      data-variant={resolvedVariant}
      locale={locale}
      getAriaValueText={resolvedGetAriaValueText}
      className={cn("flex w-full flex-col gap-1", className)}
      {...props}
    >
      <ProgressContext.Provider value={contextValue}>
        {children ?? (
          <ProgressTrack
            variant={resolvedVariant}
            size={resolvedSize}
            shape={resolvedShape}
          >
            <ProgressIndicator
              variant={resolvedVariant}
              shape={resolvedShape}
              className={indicatorClassName}
            />
          </ProgressTrack>
        )}
      </ProgressContext.Provider>
    </ProgressPrimitive.Root>
  );
}

type ProgressTrackProps = ProgressPrimitive.Track.Props &
  VariantProps<typeof progressTrackVariants>;

function ProgressTrack({
  className,
  variant: variantProp,
  size: sizeProp,
  shape: shapeProp,
  ...props
}: ProgressTrackProps) {
  const context = useContext(ProgressContext);
  const variant = variantProp ?? context.variant ?? "brand";
  const size = sizeProp ?? context.size ?? "default";
  const shape = shapeProp ?? context.shape ?? "pill";

  return (
    <ProgressPrimitive.Track
      data-slot="progress-track"
      data-variant={variant}
      className={cn(progressTrackVariants({ variant, size, shape }), className)}
      {...props}
    />
  );
}

type ProgressIndicatorProps = ProgressPrimitive.Indicator.Props &
  VariantProps<typeof progressIndicatorVariants>;

function ProgressIndicator({
  className,
  variant: variantProp,
  shape: shapeProp,
  ...props
}: ProgressIndicatorProps) {
  const context = useContext(ProgressContext);
  const variant = variantProp ?? context.variant ?? "brand";
  const shape = shapeProp ?? context.shape ?? "pill";

  return (
    <ProgressPrimitive.Indicator
      data-slot="progress-indicator"
      data-variant={variant}
      className={cn(progressIndicatorVariants({ variant, shape }), className)}
      {...props}
    />
  );
}

type ProgressLabelProps = ProgressPrimitive.Label.Props;

function ProgressLabel({ className, ...props }: ProgressLabelProps) {
  return (
    <ProgressPrimitive.Label
      data-slot="progress-label"
      className={cn("text-footnote font-medium text-foreground", className)}
      {...props}
    />
  );
}

type ProgressValueProps = ProgressPrimitive.Value.Props;

function ProgressValue({ className, ...props }: ProgressValueProps) {
  return (
    <ProgressPrimitive.Value
      data-slot="progress-value"
      className={cn(
        "ms-auto text-caption font-medium text-muted-foreground tabular-nums select-none",
        className,
      )}
      {...props}
    />
  );
}

export {
  Progress,
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
  progressIndicatorVariants,
  progressTrackVariants,
  progressVariants,
  type ProgressIndicatorProps,
  type ProgressLabelProps,
  type ProgressProps,
  type ProgressTrackProps,
  type ProgressValueProps,
};
