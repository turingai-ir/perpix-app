import type { Ref } from "react";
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
};

/**
 * Cross-platform custom scroll area with Liquid Glass scrollbars for studio panels.
 * Uses logical positioning so vertical scrollbars sit at inline-end in both LTR and RTL.
 */
function ScrollArea({
  className,
  viewportClassName,
  viewportRef,
  orientation = "vertical",
  children,
  ...props
}: ScrollAreaProps) {
  const fade = useScrollEdgeFade<HTMLDivElement>();
  const scrollsSideways =
    orientation === "horizontal" || orientation === "both";

  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn("relative overflow-hidden", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        ref={(node) => {
          fade.ref(node);
          if (typeof viewportRef === "function") viewportRef(node);
          else if (viewportRef) viewportRef.current = node;
        }}
        style={scrollsSideways ? fade.style : undefined}
        data-slot="scroll-area-viewport"
        className={cn(
          "size-full overscroll-contain rounded-[inherit] focus-ring",
          viewportClassName,
        )}
      >
        <ScrollAreaPrimitive.Content data-slot="scroll-area-content">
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
        "flex touch-none p-1 opacity-0 transition-opacity duration-(--duration-tap) select-none data-hovering:opacity-100 data-scrolling:opacity-100 motion-reduce:transition-none pointer-coarse:opacity-60",
        orientation === "vertical" && "end-1 top-0 bottom-0 w-3 justify-center",
        orientation === "horizontal" &&
          "inset-x-0 bottom-1 h-3 flex-col justify-center",
        className,
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className="relative flex-1 rounded-full bg-foreground/20 transition-colors duration-(--duration-tap) hover:bg-foreground/35 active:bg-foreground/45 motion-reduce:transition-none forced-colors:bg-[ButtonText]"
      />
    </ScrollAreaPrimitive.Scrollbar>
  );
}

export { ScrollArea, ScrollBar };
export type { ScrollAreaProps, ScrollBarProps };
