import { useSyncExternalStore, type Ref } from "react";
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { useScrollEdgeFade } from "@perpix/ui/hooks/use-scroll-edge-fade";
import { cn } from "@perpix/ui/lib/utils";

type ScrollAreaProps = ScrollAreaPrimitive.Root.Props & {
  /** Which scrollbars to render (defaults to vertical) */
  orientation?: "vertical" | "horizontal" | "both";
  /** Optional class name forwarded to the scrollable viewport */
  viewportClassName?: string;
  /** The scrolling element, for code that has to measure or drive it (a virtualised list). */
  viewportRef?: Ref<HTMLDivElement>;
  /**
   * Controls whether scrolling chains to parent containers at boundaries.
   * Defaults to `"auto"` so nested lists and horizontal carousels always let the parent scroll.
   * Pass `"contain"` on top-level app shells or isolated overlays.
   */
  overscroll?: "auto" | "contain";
};

const COARSE_POINTER = "(pointer: coarse)";

function subscribeToPointer(onChange: () => void) {
  const query = window.matchMedia(COARSE_POINTER);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const isCoarsePointer = () => window.matchMedia(COARSE_POINTER).matches;

/**
 * Cross-platform custom scroll area with Liquid Glass scrollbars for studio panels.
 * Uses logical positioning so vertical scrollbars sit at inline-end in both LTR and RTL.
 * A touch screen gets the browser's own scrolling: the drawn scrollbar measures the page on every
 * scroll event, which costs frames on a phone and shows nothing its native bar does not.
 */
function ScrollArea({
  className,
  viewportClassName,
  viewportRef,
  orientation = "vertical",
  overscroll = "auto",
  children,
  ...props
}: ScrollAreaProps) {
  const fade = useScrollEdgeFade<HTMLDivElement>();
  const isTouch = useSyncExternalStore(
    subscribeToPointer,
    isCoarsePointer,
    () => false,
  );
  const scrollsSideways =
    orientation === "horizontal" || orientation === "both";
  const overscrollClass =
    overscroll === "contain"
      ? "overscroll-contain"
      : orientation === "horizontal"
        ? "overscroll-x-contain overscroll-y-auto"
        : "overscroll-auto";

  const setViewport = (node: HTMLDivElement | null) => {
    fade.ref(node);
    if (typeof viewportRef === "function") viewportRef(node);
    else if (viewportRef) viewportRef.current = node;
  };
  const viewportStyle = scrollsSideways ? fade.style : undefined;
  const viewportClasses = cn(
    "size-full rounded-[inherit] focus-ring",
    overscrollClass,
    viewportClassName,
  );
  const contentStyle = scrollsSideways
    ? { minWidth: "fit-content" }
    : { minWidth: 0 };

  if (isTouch) {
    return (
      <ScrollAreaPrimitive.Root
        data-slot="scroll-area"
        className={cn("relative overflow-hidden", className)}
        {...props}
      >
        <div
          ref={setViewport}
          style={viewportStyle}
          data-slot="scroll-area-viewport"
          className={cn(viewportClasses, "overflow-auto")}
        >
          <div data-slot="scroll-area-content" style={contentStyle}>
            {children}
          </div>
        </div>
      </ScrollAreaPrimitive.Root>
    );
  }

  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn("relative overflow-hidden", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        ref={setViewport}
        style={viewportStyle}
        data-slot="scroll-area-viewport"
        className={viewportClasses}
      >
        {/* Base UI gives the content `min-width: fit-content`, so one long row would widen a vertical area and
            push everything in it past the edge. */}
        <ScrollAreaPrimitive.Content
          data-slot="scroll-area-content"
          style={scrollsSideways ? undefined : { minWidth: 0 }}
        >
          {children}
        </ScrollAreaPrimitive.Content>
      </ScrollAreaPrimitive.Viewport>
      {(orientation === "vertical" || orientation === "both") && (
        <ScrollBar orientation="vertical" />
      )}
      {(orientation === "horizontal" || orientation === "both") && (
        <ScrollBar orientation="horizontal" />
      )}
      {orientation === "both" && (
        <ScrollAreaPrimitive.Corner data-slot="scroll-area-corner" />
      )}
    </ScrollAreaPrimitive.Root>
  );
}

type ScrollBarProps = ScrollAreaPrimitive.Scrollbar.Props;

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: ScrollBarProps) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      orientation={orientation}
      className={cn(
        "group/scrollbar z-10 flex cursor-default touch-none p-1 opacity-45 transition-[opacity,padding] duration-(--duration-tap) select-none data-hovering:opacity-100 data-scrolling:opacity-100 motion-reduce:transition-none pointer-coarse:opacity-0 pointer-coarse:data-scrolling:opacity-60 hover-capable:hover:p-[2px]",
        orientation === "vertical" && "end-1 top-0 bottom-0 w-3 justify-center",
        orientation === "horizontal" &&
          "inset-x-0 bottom-0 h-3 flex-col justify-center",
        className,
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className="relative flex-1 cursor-grab rounded-full bg-foreground/30 transition-colors duration-(--duration-tap) group-data-[orientation=horizontal]/scrollbar:min-w-10 group-data-[orientation=vertical]/scrollbar:min-h-10 active:cursor-grabbing active:bg-foreground/60 motion-reduce:transition-none forced-colors:bg-[ButtonText] hover-capable:hover:bg-foreground/50"
      />
    </ScrollAreaPrimitive.Scrollbar>
  );
}

export { ScrollArea, ScrollBar };
export type { ScrollAreaProps, ScrollBarProps };
