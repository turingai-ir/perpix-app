import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
  type Ref,
} from "react";
import {
  Chart as ChartJS,
  registerables,
  type ChartData,
  type ChartOptions,
  type ChartType,
  type Plugin,
} from "chart.js";
import { Chart as ReactChartjsChart } from "react-chartjs-2";
import { ChartBarIcon, CircleAlertIcon } from "@animateicons/react/lucide";
import { cva, type VariantProps } from "class-variance-authority";
import { Button } from "@perpix/ui/components/button";
import { Skeleton } from "@perpix/ui/components/skeleton";
import {
  useChartTheme,
  withChartAlpha,
  type ChartThemeTokens,
} from "@perpix/ui/hooks/use-chart-theme";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { cn } from "@perpix/ui/lib/utils";

ChartJS.register(...registerables);

export type ChartConfigEntry = {
  label?: ReactNode;
  color?: string;
};

export type ChartConfig = Record<string, ChartConfigEntry>;

export interface ChartLegendItem {
  label: ReactNode;
  color: string;
  datasetIndex: number;
  hidden: boolean;
}

interface ChartContextValue {
  variant: NonNullable<VariantProps<typeof chartVariants>["variant"]>;
  theme: ChartThemeTokens;
  config?: ChartConfig;
  legendItems: ChartLegendItem[];
  setLegendItems: (items: ChartLegendItem[]) => void;
  hiddenDatasets: number[];
  toggleDataset: (index: number) => void;
}

const ChartContext = createContext<ChartContextValue | null>(null);

function useChartContext() {
  return useContext(ChartContext);
}

const chartVariants = cva("flex flex-col gap-block", {
  variants: {
    variant: {
      default:
        "rounded-card bg-card text-card-foreground shadow-raised forced-colors:border forced-colors:border-[CanvasText]",
      plain: "bg-transparent text-foreground",
      glass:
        "rounded-card glass text-foreground forced-colors:border forced-colors:border-[CanvasText]",
    },
    padding: {
      none: "p-0",
      sm: "p-inset-sm",
      default: "p-inset",
      lg: "p-inset-lg",
    },
  },
  defaultVariants: {
    variant: "default",
    padding: "default",
  },
});

const chartCanvasVariants = cva("relative w-full min-w-0", {
  variants: {
    size: {
      sm: "h-44 sm:h-48",
      default: "h-56 sm:h-64",
      lg: "h-72 sm:h-80",
      auto: "min-h-48",
    },
  },
  defaultVariants: {
    size: "default",
  },
});

type ChartProps = ComponentProps<"section"> &
  VariantProps<typeof chartVariants> & {
    /** Optional series label and token color overrides keyed by dataset index or key */
    config?: ChartConfig;
    /** Controlled list of hidden dataset indices */
    hiddenDatasets?: number[];
    /** Uncontrolled initial hidden dataset indices */
    defaultHiddenDatasets?: number[];
    /** Callback fired when a dataset visibility is toggled */
    onToggleDataset?: (datasetIndex: number, nextHidden: number[]) => void;
  };

/**
 * Root container for PerPix canvas charts. Manages theme token synchronization,
 * RTL direction, and shared dataset visibility state for `ChartCanvas` and `ChartLegend`.
 */
function Chart({
  className,
  variant = "default",
  padding = "default",
  config,
  hiddenDatasets: controlledHidden,
  defaultHiddenDatasets = [],
  onToggleDataset,
  children,
  ...props
}: ChartProps) {
  const containerRef = useRef<HTMLElement>(null);
  const theme = useChartTheme(containerRef);
  const [uncontrolledHidden, setUncontrolledHidden] = useState<number[]>(
    defaultHiddenDatasets,
  );
  const [legendItems, setLegendItems] = useState<ChartLegendItem[]>([]);

  const resolvedVariant = variant ?? "default";
  const hiddenDatasets = controlledHidden ?? uncontrolledHidden;

  const toggleDataset = useCallback(
    (datasetIndex: number) => {
      const exists = hiddenDatasets.includes(datasetIndex);
      const next = exists
        ? hiddenDatasets.filter((idx) => idx !== datasetIndex)
        : [...hiddenDatasets, datasetIndex];

      if (controlledHidden === undefined) {
        setUncontrolledHidden(next);
      }
      onToggleDataset?.(datasetIndex, next);
    },
    [controlledHidden, hiddenDatasets, onToggleDataset],
  );

  const contextValue = useMemo<ChartContextValue>(
    () => ({
      variant: resolvedVariant,
      theme,
      config,
      legendItems,
      setLegendItems,
      hiddenDatasets,
      toggleDataset,
    }),
    [
      resolvedVariant,
      theme,
      config,
      legendItems,
      hiddenDatasets,
      toggleDataset,
    ],
  );

  return (
    <ChartContext.Provider value={contextValue}>
      <section
        ref={containerRef}
        data-slot="chart"
        data-variant={resolvedVariant}
        className={cn(
          chartVariants({ variant: resolvedVariant, padding }),
          className,
        )}
        {...props}
      >
        {children}
      </section>
    </ChartContext.Provider>
  );
}

function ChartHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="chart-header"
      className={cn(
        "flex flex-col gap-group sm:flex-row sm:items-start sm:justify-between",
        className,
      )}
      {...props}
    />
  );
}

function ChartTitle({ className, ...props }: ComponentProps<"h3">) {
  return (
    <h3
      data-slot="chart-title"
      className={cn("text-headline font-semibold text-foreground", className)}
      {...props}
    />
  );
}

function ChartDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="chart-description"
      className={cn("text-footnote text-muted-foreground", className)}
      {...props}
    />
  );
}

function ChartToolbar({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="chart-toolbar"
      className={cn("flex flex-wrap items-center gap-group", className)}
      {...props}
    />
  );
}

function ChartFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="chart-footer"
      className={cn("text-footnote text-muted-foreground", className)}
      {...props}
    />
  );
}

const SEGMENTED_TYPES = new Set<ChartType>(["pie", "doughnut", "polarArea"]);
const RADIAL_TYPES = new Set<ChartType>(["radar", "polarArea"]);

function isDatasetEmpty<TType extends ChartType>(
  data: ChartData<TType>,
): boolean {
  if (!data.datasets || data.datasets.length === 0) return true;
  return data.datasets.every((ds) => !ds.data || ds.data.length === 0);
}

type ChartCanvasProps<TType extends ChartType = ChartType> = Omit<
  ComponentProps<"div">,
  "children"
> &
  VariantProps<typeof chartCanvasVariants> & {
    /** Chart.js chart type */
    type: TType;
    /** Chart.js data payload */
    data: ChartData<TType>;
    /** Chart.js options merged on top of PerPix theme & RTL defaults */
    options?: ChartOptions<TType>;
    /** Optional Chart.js plugins */
    plugins?: Plugin<TType>[];
    /** Accessible label for the canvas element */
    ariaLabel: string;
    /** Displays a skeleton placeholder matching the canvas dimensions */
    loading?: boolean;
    /** Displays the error fallback state */
    error?: boolean;
    /** Localized error message shown when `error` is true */
    errorText?: ReactNode;
    /** Localized retry button label */
    retryLabel?: string;
    /** Callback invoked when the retry button is pressed */
    onRetry?: () => void;
    /** Explicitly renders the empty state (auto-detected when datasets are empty) */
    empty?: boolean;
    /** Custom empty state content */
    emptyState?: ReactNode;
    /** Enables hover/click interactions on the canvas (default true) */
    interactive?: boolean;
    /** Optional controlled hidden dataset indices when used standalone */
    hiddenDatasets?: number[];
    /** Ref forwarded to the underlying Chart.js instance */
    chartRef?: Ref<ChartJS<TType> | undefined>;
  };

/**
 * Responsive Chart.js `<canvas>` wrapper with automatic PerPix theme tokens,
 * RTL alignment, reduced-motion handling, and loading/error/empty states.
 */
function ChartCanvas<TType extends ChartType = ChartType>({
  type,
  data,
  options,
  plugins,
  size = "default",
  ariaLabel,
  loading = false,
  error = false,
  errorText,
  retryLabel,
  onRetry,
  empty,
  emptyState,
  interactive = true,
  hiddenDatasets: propHidden,
  chartRef,
  className,
  ...props
}: ChartCanvasProps<TType>) {
  const fallbackRef = useRef<HTMLDivElement>(null);
  const fallbackTheme = useChartTheme(fallbackRef);
  const ctx = useChartContext();

  const theme = ctx?.theme ?? fallbackTheme;
  const hiddenDatasets = propHidden ?? ctx?.hiddenDatasets ?? [];
  const config = ctx?.config;
  const setLegendItems = ctx?.setLegendItems;

  const { themedData, derivedLegendItems } = useMemo(() => {
    const isSegmented = SEGMENTED_TYPES.has(type);
    const isLine = type === "line" || type === "radar";

    const nextDatasets = data.datasets.map((dataset, idx) => {
      const paletteColor = theme.palette[idx % theme.palette.length];
      const configEntry = config?.[String(idx)];
      const baseColor = configEntry?.color ?? paletteColor;

      const defaultBg = isSegmented
        ? theme.palette.map((c) => withChartAlpha(c, 0.88))
        : withChartAlpha(baseColor, isLine ? 0.16 : 0.84);

      const defaultBorder = isSegmented ? theme.card : baseColor;

      return {
        ...dataset,
        // A hidden slice of a segmented chart keeps its place with no value.
        ...(isSegmented
          ? {
              data: dataset.data.map((value, slice) =>
                hiddenDatasets.includes(slice) ? null : value,
              ),
            }
          : {}),
        hidden:
          (!isSegmented && hiddenDatasets.includes(idx)) ||
          Boolean((dataset as { hidden?: boolean }).hidden),
        backgroundColor: dataset.backgroundColor ?? defaultBg,
        borderColor: dataset.borderColor ?? defaultBorder,
        borderWidth: dataset.borderWidth ?? (isSegmented ? 2 : 2),
      };
    });

    const sliceItems: ChartLegendItem[] = (data.labels ?? []).map(
      (label, idx) => {
        const colors = data.datasets[0]?.backgroundColor;
        const own = Array.isArray(colors) ? colors[idx] : undefined;
        return {
          label: config?.[String(idx)]?.label ?? String(label),
          color:
            typeof own === "string"
              ? own
              : theme.palette[idx % theme.palette.length],
          datasetIndex: idx,
          hidden: hiddenDatasets.includes(idx),
        };
      },
    );

    const datasetItems: ChartLegendItem[] = nextDatasets.map((ds, idx) => {
      const bg = ds.borderColor;
      const swatch =
        typeof bg === "string" ? bg : theme.palette[idx % theme.palette.length];
      return {
        label: config?.[String(idx)]?.label ?? ds.label ?? "",
        color: swatch,
        datasetIndex: idx,
        hidden: hiddenDatasets.includes(idx),
      };
    });

    return {
      themedData: {
        ...data,
        datasets: nextDatasets,
      } as ChartData<TType>,
      derivedLegendItems: isSegmented ? sliceItems : datasetItems,
    };
  }, [data, type, theme.palette, theme.card, config, hiddenDatasets]);

  useEffect(() => {
    setLegendItems?.(derivedLegendItems);
  }, [setLegendItems, derivedLegendItems]);

  const mergedOptions = useMemo<ChartOptions<TType>>(() => {
    const isSegmented = SEGMENTED_TYPES.has(type);
    const isRadial = RADIAL_TYPES.has(type);

    const baseScales = isSegmented
      ? undefined
      : isRadial
        ? {
            r: {
              grid: { color: withChartAlpha(theme.border, 0.25) },
              angleLines: { color: withChartAlpha(theme.border, 0.25) },
              pointLabels: {
                color: theme.mutedForeground,
                font: { family: theme.fontFamily, size: 12 },
              },
              ticks: {
                color: theme.mutedForeground,
                backdropColor: "transparent",
                font: { family: theme.fontFamily, size: 11 },
              },
            },
          }
        : {
            x: {
              grid: { display: false },
              border: { display: false },
              ticks: {
                autoSkip: true,
                autoSkipPadding: 16,
                maxRotation: 0,
                padding: 8,
                color: theme.mutedForeground,
                font: { family: theme.fontFamily, size: 11 },
              },
            },
            y: {
              position: theme.isRtl ? ("right" as const) : ("left" as const),
              grid: { color: withChartAlpha(theme.border, 0.2) },
              border: { display: false },
              ticks: {
                color: theme.mutedForeground,
                font: { family: theme.fontFamily, size: 12 },
              },
            },
          };

    const baseOptions: Record<string, unknown> = {
      responsive: true,
      maintainAspectRatio: false,
      animation: theme.reducedMotion ? false : undefined,
      events: interactive
        ? ["mousemove", "mouseout", "click", "touchstart", "touchmove"]
        : [],
      plugins: {
        legend: {
          rtl: theme.isRtl,
          textDirection: theme.isRtl ? "rtl" : "ltr",
          labels: {
            color: theme.mutedForeground,
            usePointStyle: true,
            boxWidth: 8,
            boxHeight: 8,
            font: { family: theme.fontFamily, size: 12 },
          },
        },
        tooltip: {
          enabled: interactive,
          rtl: theme.isRtl,
          textDirection: theme.isRtl ? "rtl" : "ltr",
          backgroundColor: theme.popover,
          titleColor: theme.popoverForeground,
          bodyColor: theme.popoverForeground,
          borderColor: theme.border,
          borderWidth: 1,
          padding: 10,
          cornerRadius: 12,
          titleFont: { family: theme.fontFamily, size: 12, weight: "bold" },
          bodyFont: { family: theme.fontFamily, size: 12 },
        },
      },
      ...(baseScales ? { scales: baseScales } : {}),
    };

    const userPlugins =
      (options as Record<string, unknown> | undefined)?.plugins ?? {};
    const userScales =
      (options as Record<string, unknown> | undefined)?.scales ?? {};

    return {
      ...baseOptions,
      ...options,
      plugins: {
        ...(baseOptions.plugins as Record<string, unknown>),
        ...(userPlugins as Record<string, unknown>),
      },
      ...(baseScales || Object.keys(userScales).length > 0
        ? {
            scales: {
              ...(baseScales ?? {}),
              ...(userScales as Record<string, unknown>),
            },
          }
        : {}),
    } as ChartOptions<TType>;
  }, [type, theme, interactive, options]);

  const showEmpty = empty ?? isDatasetEmpty(data);

  return (
    <div
      ref={fallbackRef}
      data-slot="chart-canvas"
      data-chart-type={type}
      data-interactive={interactive ? "true" : "false"}
      className={cn(chartCanvasVariants({ size }), className)}
      {...props}
    >
      {loading ? (
        <Skeleton
          shape="card"
          variant={ctx?.variant === "glass" ? "glass" : "subtle"}
          className="h-full w-full"
        />
      ) : error ? (
        <div
          data-slot="chart-error"
          role="alert"
          className="flex h-full w-full flex-col items-center justify-center gap-group rounded-card border border-destructive/25 bg-destructive/8 p-inset text-center"
        >
          <CircleAlertIcon
            className="size-6 text-destructive"
            aria-hidden="true"
          />
          {errorText ? (
            <p className="text-footnote text-foreground">{errorText}</p>
          ) : null}
          {onRetry && retryLabel ? (
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              {retryLabel}
            </Button>
          ) : null}
        </div>
      ) : showEmpty ? (
        <div
          data-slot="chart-empty"
          className="flex h-full w-full flex-col items-center justify-center gap-group rounded-card border border-border/60 bg-muted/35 p-inset text-center text-muted-foreground"
        >
          {emptyState ?? (
            <ChartBarIcon className="size-6 opacity-60" aria-hidden="true" />
          )}
        </div>
      ) : (
        <ReactChartjsChart
          ref={chartRef}
          type={type}
          data={themedData}
          options={mergedOptions}
          plugins={plugins}
          role="img"
          aria-label={ariaLabel}
        />
      )}
    </div>
  );
}

type ChartLegendProps = ComponentProps<"div"> & {
  /** Explicit legend items; falls back to datasets registered in ChartContext */
  items?: ChartLegendItem[];
  /** Allows clicking legend items to toggle dataset visibility (default true) */
  interactive?: boolean;
  /** Optional override handler when an item is toggled */
  onToggle?: (datasetIndex: number) => void;
};

/**
 * Interactive HTML legend for toggling dataset visibility with 44px mobile touch targets.
 */
function ChartLegend({
  items: propItems,
  interactive = true,
  onToggle,
  className,
  ...props
}: ChartLegendProps) {
  const ctx = useChartContext();
  const items = propItems ?? ctx?.legendItems ?? [];

  if (items.length === 0) return null;

  return (
    <div
      data-slot="chart-legend"
      className={cn("flex flex-wrap items-center gap-group", className)}
      {...props}
    >
      {items.map((item) => {
        const handleClick = () => {
          if (!interactive) return;
          triggerHaptic("selection");
          if (onToggle) {
            onToggle(item.datasetIndex);
          } else {
            ctx?.toggleDataset(item.datasetIndex);
          }
        };

        if (!interactive) {
          return (
            <span
              key={item.datasetIndex}
              data-slot="chart-legend-item"
              data-hidden={item.hidden ? "true" : undefined}
              className={cn(
                "inline-flex items-center gap-1 text-footnote text-muted-foreground",
                item.hidden && "line-through opacity-45",
              )}
            >
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              <span>{item.label}</span>
            </span>
          );
        }

        return (
          <button
            key={item.datasetIndex}
            type="button"
            data-slot="chart-legend-item"
            data-hidden={item.hidden ? "true" : undefined}
            aria-pressed={!item.hidden}
            onClick={handleClick}
            className={cn(
              "relative inline-flex pressable items-center gap-1 rounded-control px-2 py-1 text-footnote font-medium text-foreground focus-ring transition-[opacity,background-color] duration-(--duration-press) ease-(--ease-spring) motion-reduce:transition-none pointer-coarse:min-h-touch hover-capable:hover:bg-muted/60",
              item.hidden && "text-muted-foreground line-through opacity-50",
            )}
          >
            <span
              aria-hidden="true"
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export {
  Chart,
  ChartCanvas,
  ChartDescription,
  ChartFooter,
  ChartHeader,
  ChartLegend,
  ChartTitle,
  ChartToolbar,
  chartCanvasVariants,
  chartVariants,
};
export type { ChartCanvasProps, ChartLegendProps, ChartProps };
