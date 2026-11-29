import { useRef, type CSSProperties } from "react";
import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { useDirection } from "@base-ui/react/direction-provider";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@perpix/ui/lib/utils";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { useDragScroll } from "@perpix/ui/hooks/use-drag-scroll";

type TabsProps = TabsPrimitive.Root.Props;

function Tabs(props: TabsProps) {
  return <TabsPrimitive.Root data-slot="tabs" {...props} />;
}

const tabsListVariants = cva(
  "group/tabs-list relative flex min-h-11 items-center gap-1 rounded-full p-1 text-muted-foreground pointer-coarse:min-h-13",
  {
    variants: {
      variant: {
        glass: "glass",
        subtle: "glass-flat border border-glass-edge-light/60",
      },
      scrollable: {
        true: "w-full max-w-full justify-start overflow-x-auto no-scrollbar scroll-snap-x overscroll-x-contain select-none cursor-grab active:cursor-grabbing",
        false: "inline-flex justify-center",
      },
    },
    defaultVariants: {
      variant: "glass",
      scrollable: false,
    },
  },
);

type TabsListProps = TabsPrimitive.List.Props &
  VariantProps<typeof tabsListVariants> & {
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

  const resolvedVariant = variant ?? "glass";
  const isRtl = contextDirection === "rtl" || hookIsRtl;

  if (!scrollable) {
    return (
      <TabsPrimitive.List
        data-slot="tabs-list"
        data-variant={resolvedVariant}
        style={style}
        className={cn(
          tabsListVariants({ variant: resolvedVariant, scrollable: false }),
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
    <div
      data-slot="tabs-scroll-wrapper"
      className="group/tabs-wrapper relative flex w-full max-w-full items-center"
    >
      {showArrows && canScrollStart ? (
        <button
          type="button"
          aria-label={previousLabel}
          onClick={scrollStart}
          className="absolute start-1 z-20 flex size-7 items-center justify-center rounded-full glass text-foreground shadow-raised transition-[transform,opacity] duration-(--duration-press) hover:scale-110 active:scale-95 focus-ring motion-reduce:transition-none pointer-coarse:hidden"
        >
          <CaretLeftIcon
            aria-hidden="true"
            className="size-3.5 rtl:rotate-180"
          />
        </button>
      ) : null}

      <TabsPrimitive.List
        ref={listRef}
        data-slot="tabs-list"
        data-variant={resolvedVariant}
        data-scrollable=""
        data-dragging={isDragging ? "" : undefined}
        data-scroll-start={canScrollStart ? "" : undefined}
        data-scroll-end={canScrollEnd ? "" : undefined}
        style={{ ...maskStyle, ...style }}
        className={cn(
          tabsListVariants({ variant: resolvedVariant, scrollable: true }),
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
          className="absolute end-1 z-20 flex size-7 items-center justify-center rounded-full glass text-foreground shadow-raised transition-[transform,opacity] duration-(--duration-press) hover:scale-110 active:scale-95 focus-ring motion-reduce:transition-none pointer-coarse:hidden"
        >
          <CaretRightIcon
            aria-hidden="true"
            className="size-3.5 rtl:rotate-180"
          />
        </button>
      ) : null}
    </div>
  );
}

type TabsIndicatorProps = TabsPrimitive.Indicator.Props;

function TabsIndicator({ className, ...props }: TabsIndicatorProps) {
  return (
    <TabsPrimitive.Indicator
      data-slot="tabs-indicator"
      className={cn(
        "absolute top-[var(--active-tab-top)] left-[var(--active-tab-left)] z-0 h-[var(--active-tab-height)] w-[var(--active-tab-width)] rounded-full border border-glass-edge-light bg-card shadow-raised transition-[left,top,width,height] duration-(--duration-enter) ease-(--ease-spring) motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

type TabsTriggerProps = TabsPrimitive.Tab.Props;

function TabsTrigger({
  className,
  onClick,
  onFocus,
  ...props
}: TabsTriggerProps) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      onClick={(event) => {
        triggerHaptic("selection");
        scrollTabIntoView(event.currentTarget);
        onClick?.(event);
      }}
      onFocus={(event) => {
        scrollTabIntoView(event.currentTarget);
        onFocus?.(event);
      }}
      className={cn(
        "relative z-10 inline-flex shrink-0 scroll-snap-center pressable items-center justify-center rounded-full border border-transparent px-4 py-1.5 text-body font-medium whitespace-nowrap text-muted-foreground transition-colors duration-(--duration-press) outline-none hover:text-foreground focus-ring disabled:pointer-events-none disabled:opacity-45 data-disabled:pointer-events-none data-disabled:opacity-45 pointer-coarse:min-h-11 pointer-coarse:px-5",
        "group-data-[dragging]/tabs-list:active:scale-100 group-data-[dragging]/tabs-list:cursor-grabbing",
        "data-active:font-semibold data-active:text-foreground",
        "data-active:border-glass-edge-light data-active:bg-card data-active:shadow-raised",
        "group-has-[[data-slot=tabs-indicator]]/tabs-list:data-active:border-transparent group-has-[[data-slot=tabs-indicator]]/tabs-list:data-active:bg-transparent group-has-[[data-slot=tabs-indicator]]/tabs-list:data-active:shadow-none",
        className,
      )}
      {...props}
    />
  );
}

type TabsContentProps = TabsPrimitive.Panel.Props;

function TabsContent({ className, ...props }: TabsContentProps) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn(
        "mt-inset transition-opacity duration-(--duration-press) ease-(--ease-enter) outline-none focus-ring motion-reduce:transition-none data-starting-style:opacity-0",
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
  tabsListVariants,
  type TabsContentProps,
  type TabsListProps,
  type TabsProps,
  type TabsTriggerProps,
};
