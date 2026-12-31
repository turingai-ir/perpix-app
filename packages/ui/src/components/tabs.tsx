import {
  createContext,
  useContext,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { useDirection } from "@base-ui/react/direction-provider";
import { ChevronLeftIcon, ChevronRightIcon } from "@animateicons/react/lucide";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@perpix/ui/lib/utils";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import {
  iconAnimationProps,
  pulseChildIcons,
  withIconAnimation,
} from "@perpix/ui/lib/icon-animation";
import { useDragScroll } from "@perpix/ui/hooks/use-drag-scroll";

type TabsProps = TabsPrimitive.Root.Props;

function Tabs(props: TabsProps) {
  return <TabsPrimitive.Root data-slot="tabs" {...props} />;
}

type TabsVariant =
  | "glass"
  | "subtle"
  | "flat"
  | "ghost"
  | "outline"
  | "tinted"
  | "underline"
  | "segmented";
type TabsSize = "sm" | "md" | "lg";

const TabsStyleContext = createContext<{
  variant: TabsVariant;
  size: TabsSize;
}>({ variant: "glass", size: "md" });

const tabsListVariants = cva(
  "group/tabs-list relative flex items-center gap-1 rounded-full p-1 text-muted-foreground data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch data-[orientation=vertical]:rounded-control",
  {
    variants: {
      variant: {
        glass: "border border-border/50 bg-foreground/8",
        subtle: "border border-glass-edge-light/60 bg-foreground/6",
        flat: "bg-foreground/6",
        ghost: "bg-transparent",
        outline: "border border-border bg-transparent",
        tinted: "glass-flat",
        underline:
          "gap-4 rounded-none border-b border-border bg-transparent p-0 data-[orientation=vertical]:gap-0 data-[orientation=vertical]:rounded-none data-[orientation=vertical]:border-s data-[orientation=vertical]:border-b-0",
        segmented:
          "w-full rounded-full border border-border/60 bg-foreground/8",
      },
      size: {
        sm: "min-h-8 pointer-coarse:min-h-touch",
        md: "min-h-10 pointer-coarse:min-h-touch",
        lg: "min-h-12 pointer-coarse:min-h-touch-lg",
      },
      scrollable: {
        true: "w-full max-w-full cursor-grab scroll-snap-x justify-start overflow-x-auto overscroll-x-contain select-none active:cursor-grabbing",
        false: "justify-center",
      },
    },
    compoundVariants: [
      { variant: "underline", class: "min-h-0 pointer-coarse:min-h-0" },
      {
        scrollable: false,
        variant: [
          "glass",
          "subtle",
          "flat",
          "ghost",
          "outline",
          "tinted",
          "underline",
        ],
        class: "inline-flex",
      },
    ],
    defaultVariants: {
      variant: "glass",
      size: "md",
      scrollable: false,
    },
  },
);

const tabsIndicatorVariants = cva(
  "absolute z-0 transition-[left,top,width,height] duration-(--duration-enter) ease-(--ease-spring) motion-reduce:transition-none",
  {
    variants: {
      variant: {
        glass:
          "rounded-full border border-glass-edge-light bg-card shadow-raised dark:bg-foreground/14",
        subtle:
          "rounded-full border border-glass-edge-light bg-card shadow-raised dark:bg-foreground/14",
        flat: "rounded-full border border-glass-edge-light/60 bg-card shadow-raised dark:bg-foreground/14",
        ghost: "rounded-full bg-foreground/8",
        outline: "rounded-full border border-foreground/25 bg-transparent",
        tinted: "rounded-full bg-primary shadow-raised",
        underline:
          "top-[calc(var(--active-tab-top)+var(--active-tab-height)-2px)] left-[var(--active-tab-left)] h-[2px] w-[var(--active-tab-width)] rounded-full bg-primary group-data-[orientation=vertical]/tabs-list:top-[var(--active-tab-top)] group-data-[orientation=vertical]/tabs-list:h-[var(--active-tab-height)] group-data-[orientation=vertical]/tabs-list:w-1 rtl:group-data-[orientation=vertical]/tabs-list:left-[calc(var(--active-tab-left)+var(--active-tab-width)-2px)]",
        segmented:
          "rounded-full border border-glass-edge-light bg-card shadow-raised dark:bg-foreground/14",
      },
    },
    compoundVariants: [
      {
        variant: [
          "glass",
          "subtle",
          "flat",
          "ghost",
          "outline",
          "tinted",
          "segmented",
        ],
        class:
          "top-[var(--active-tab-top)] left-[var(--active-tab-left)] h-[var(--active-tab-height)] w-[var(--active-tab-width)]",
      },
    ],
    defaultVariants: { variant: "glass" },
  },
);

const tabsTriggerVariants = cva(
  "relative z-10 inline-flex shrink-0 pressable scroll-snap-center items-center justify-center gap-2 border border-transparent font-medium whitespace-nowrap text-muted-foreground focus-ring transition-colors duration-(--duration-press) outline-none group-data-[dragging]/tabs-list:cursor-grabbing group-data-[orientation=vertical]/tabs-list:justify-start group-data-[dragging]/tabs-list:active:scale-100 disabled:pointer-events-none disabled:opacity-60 data-disabled:pointer-events-none data-disabled:opacity-60 data-active:font-semibold data-active:text-foreground hover-capable:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        glass:
          "rounded-full data-active:border-glass-edge-light data-active:bg-card data-active:shadow-raised",
        subtle:
          "rounded-full data-active:border-glass-edge-light data-active:bg-card data-active:shadow-raised",
        flat: "rounded-full data-active:bg-background",
        ghost: "rounded-full data-active:bg-foreground/8",
        outline: "rounded-full data-active:border-foreground/25",
        tinted:
          "rounded-full data-active:bg-primary data-active:text-primary-foreground",
        underline:
          "rounded-none px-1 group-data-[orientation=vertical]/tabs-list:px-4 data-active:text-primary data-active:shadow-[inset_0_-2px_0_var(--color-primary)] group-data-[orientation=vertical]/tabs-list:data-active:shadow-[inset_2px_0_0_var(--color-primary)]",
        segmented:
          "flex-1 rounded-full data-active:border-glass-edge-light data-active:bg-card data-active:shadow-raised",
      },
      size: {
        sm: "px-3 py-1 text-footnote pointer-coarse:min-h-touch pointer-coarse:px-4 [&_svg:not([class*='size-'])]:size-4",
        md: "px-4 py-1 text-body pointer-coarse:min-h-touch pointer-coarse:px-5 [&_svg:not([class*='size-'])]:size-4",
        lg: "px-5 py-2 text-headline pointer-coarse:min-h-touch-lg pointer-coarse:px-6 [&_svg:not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: { variant: "glass", size: "md" },
  },
);

type TabsListProps = TabsPrimitive.List.Props &
  Omit<VariantProps<typeof tabsListVariants>, "variant" | "size"> & {
    /** Visual style of the list, its indicator and triggers. */
    variant?: TabsVariant;
    /** Height, padding and type size of the triggers. */
    size?: TabsSize;
    /**
     * Whether to automatically render the sliding pill indicator.
     * Defaults to `true` for authentic Apple HIG smooth sliding.
     */
    indicator?: boolean;
    /**
     * Whether to enable horizontal momentum and drag scrolling when tabs exceed parent width.
     */
    scrollable?: boolean;
    /**
     * Whether to render floating glass scroll arrows at the edges on desktop when content overflows.
     * Defaults to `true`.
     */
    showArrows?: boolean;
    /** Accessible label for the previous scroll button. Defaults to "تب‌های قبلی". */
    previousLabel?: string;
    /** Accessible label for the next scroll button. Defaults to "تب‌های بعدی". */
    nextLabel?: string;
  };

/**
 * Calculates edge fade mask in physical screen coordinates.
 * - In RTL: Start is on the RIGHT; End is on the LEFT.
 * - In LTR: Start is on the LEFT; End is on the RIGHT.
 */
function getMaskImage(
  canScrollStart: boolean,
  canScrollEnd: boolean,
  isRtl: boolean,
): string | undefined {
  if (canScrollStart && canScrollEnd) {
    return "linear-gradient(to right, transparent 0, black 32px, black calc(100% - 32px), transparent 100%)";
  }
  const fadeLeft = isRtl ? canScrollEnd : canScrollStart;
  const fadeRight = isRtl ? canScrollStart : canScrollEnd;

  if (fadeLeft) {
    return "linear-gradient(to right, transparent 0, black 32px, black 100%)";
  }
  if (fadeRight) {
    return "linear-gradient(to left, transparent 0, black 32px, black 100%)";
  }
  return undefined;
}

function scrollTabIntoView(target: HTMLElement) {
  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView?.({
    behavior: prefersReducedMotion ? "auto" : "smooth",
    block: "nearest",
    inline: "center",
  });
}

function TabsList({
  className,
  children,
  variant = "glass",
  size = "md",
  indicator = true,
  scrollable = false,
  showArrows = true,
  previousLabel = "تب‌های قبلی",
  nextLabel = "تب‌های بعدی",
  style,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onClickCapture,
  ...props
}: TabsListProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const contextDirection = useDirection();
  const {
    canScrollStart,
    canScrollEnd,
    isDragging,
    isRtl: hookIsRtl,
    scrollStart,
    scrollEnd,
    containerProps,
  } = useDragScroll(listRef);

  const resolvedVariant = variant;
  const styleContext = { variant: resolvedVariant, size };
  const isRtl = contextDirection === "rtl" || hookIsRtl;

  if (!scrollable) {
    return (
      <TabsStyleContext.Provider value={styleContext}>
        <TabsPrimitive.List
          data-slot="tabs-list"
          data-variant={resolvedVariant}
          data-size={size}
          style={style}
          className={cn(
            tabsListVariants({
              variant: resolvedVariant,
              size,
              scrollable: false,
            }),
            className,
          )}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          onClickCapture={onClickCapture}
          {...props}
        >
          {indicator && <TabsIndicator />}
          {children}
        </TabsPrimitive.List>
      </TabsStyleContext.Provider>
    );
  }

  const maskImage = getMaskImage(canScrollStart, canScrollEnd, isRtl);
  const maskStyle: CSSProperties | undefined = maskImage
    ? {
        WebkitMaskImage: maskImage,
        maskImage,
      }
    : undefined;

  return (
    <TabsStyleContext.Provider value={styleContext}>
      <div
        data-slot="tabs-scroll-wrapper"
        className="group/tabs-wrapper relative flex w-full max-w-full items-center"
      >
        {showArrows && canScrollStart ? (
          <button
            type="button"
            aria-label={previousLabel}
            onClick={scrollStart}
            {...iconAnimationProps()}
            className="absolute start-1 z-20 flex size-7 items-center justify-center rounded-full glass-flat text-foreground shadow-raised focus-ring transition-[transform,opacity] duration-(--duration-press) active:scale-95 motion-reduce:transition-none pointer-coarse:hidden hover-capable:hover:scale-110"
          >
            <ChevronLeftIcon
              aria-hidden="true"
              className="size-4 rtl:rotate-180"
            />
          </button>
        ) : null}

        <TabsPrimitive.List
          ref={listRef}
          data-slot="tabs-list"
          data-variant={resolvedVariant}
          data-size={size}
          data-scrollable=""
          data-dragging={isDragging ? "" : undefined}
          data-scroll-start={canScrollStart ? "" : undefined}
          data-scroll-end={canScrollEnd ? "" : undefined}
          style={{ ...maskStyle, ...style }}
          className={cn(
            tabsListVariants({
              variant: resolvedVariant,
              size,
              scrollable: true,
            }),
            isDragging && "snap-none scroll-auto",
            className,
          )}
          onPointerDown={(event) => {
            containerProps.onPointerDown(event);
            onPointerDown?.(event);
          }}
          onPointerMove={(event) => {
            containerProps.onPointerMove(event);
            onPointerMove?.(event);
          }}
          onPointerUp={(event) => {
            containerProps.onPointerUp(event);
            onPointerUp?.(event);
          }}
          onPointerCancel={(event) => {
            containerProps.onPointerCancel(event);
            onPointerCancel?.(event);
          }}
          onClickCapture={(event) => {
            containerProps.onClickCapture(event);
            onClickCapture?.(event);
          }}
          {...props}
        >
          {indicator && <TabsIndicator />}
          {children}
        </TabsPrimitive.List>

        {showArrows && canScrollEnd ? (
          <button
            type="button"
            aria-label={nextLabel}
            onClick={scrollEnd}
            {...iconAnimationProps()}
            className="absolute end-1 z-20 flex size-7 items-center justify-center rounded-full glass-flat text-foreground shadow-raised focus-ring transition-[transform,opacity] duration-(--duration-press) active:scale-95 motion-reduce:transition-none pointer-coarse:hidden hover-capable:hover:scale-110"
          >
            <ChevronRightIcon
              aria-hidden="true"
              className="size-4 rtl:rotate-180"
            />
          </button>
        ) : null}
      </div>
    </TabsStyleContext.Provider>
  );
}

type TabsIndicatorProps = TabsPrimitive.Indicator.Props;

function TabsIndicator({ className, ...props }: TabsIndicatorProps) {
  const { variant } = useContext(TabsStyleContext);
  return (
    <TabsPrimitive.Indicator
      data-slot="tabs-indicator"
      data-variant={variant}
      className={cn(tabsIndicatorVariants({ variant }), className)}
      {...props}
    />
  );
}

type TabsTriggerProps = TabsPrimitive.Tab.Props & {
  /** Small count or status shown after the label, e.g. unread items. */
  badge?: ReactNode;
};

function TabsTrigger({
  className,
  children,
  badge,
  onClick,
  onFocus,
  onMouseEnter,
  onMouseLeave,
  onPointerDown,
  onPointerCancel,
  ...props
}: TabsTriggerProps) {
  const { variant, size } = useContext(TabsStyleContext);
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      data-variant={variant}
      data-size={size}
      onClick={(event) => {
        if (!props.disabled) pulseChildIcons(event.currentTarget);
        triggerHaptic("selection");
        scrollTabIntoView(event.currentTarget);
        onClick?.(event);
      }}
      onFocus={(event) => {
        scrollTabIntoView(event.currentTarget);
        onFocus?.(event);
      }}
      {...withIconAnimation(
        { onMouseEnter, onMouseLeave, onPointerDown, onPointerCancel },
        Boolean(props.disabled),
      )}
      className={(state) =>
        cn(
          tabsTriggerVariants({ variant, size }),
          "group-has-[[data-slot=tabs-indicator]]/tabs-list:data-active:border-transparent group-has-[[data-slot=tabs-indicator]]/tabs-list:data-active:bg-transparent group-has-[[data-slot=tabs-indicator]]/tabs-list:data-active:shadow-none",
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      {children}
      {badge === undefined || badge === null ? null : (
        <span
          data-slot="tabs-badge"
          className="inline-flex min-w-5 items-center justify-center rounded-full bg-foreground/10 px-1 text-caption leading-5 font-semibold tabular-nums in-data-active:bg-primary in-data-active:text-primary-foreground"
        >
          {badge}
        </span>
      )}
    </TabsPrimitive.Tab>
  );
}

type TabsContentProps = TabsPrimitive.Panel.Props;

function TabsContent({ className, ...props }: TabsContentProps) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn(
        "mt-inset focus-ring transition-opacity duration-(--duration-press) ease-(--ease-enter) outline-none data-starting-style:opacity-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

export {
  Tabs,
  TabsContent,
  TabsIndicator,
  TabsList,
  TabsTrigger,
  tabsIndicatorVariants,
  tabsListVariants,
  tabsTriggerVariants,
  type TabsContentProps,
  type TabsListProps,
  type TabsProps,
  type TabsSize,
  type TabsTriggerProps,
  type TabsVariant,
};
