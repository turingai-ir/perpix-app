import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { cn } from "@perpix/ui/lib/utils";

type ScrollAreaProps = ScrollAreaPrimitive.Root.Props & {
  /** Which scrollbars to render (defaults to vertical) */
  orientation?: "vertical" | "horizontal" | "both";
  /** Optional class name forwarded to the scrollable viewport */
  viewportClassName?: string;
};

/**
 * Cross-platform custom scroll area with Liquid Glass scrollbars for studio panels.
 * Uses logical positioning so vertical scrollbars sit at inline-end in both LTR and RTL.
 */
function ScrollArea({
  className,
  viewportClassName,
  orientation = "vertical",
  children,
  ...props
}: ScrollAreaProps) {
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn("relative overflow-hidden", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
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
        "flex touch-none p-0.5 opacity-0 transition-opacity duration-(--duration-tap) select-none motion-reduce:transition-none data-hovering:opacity-100 data-scrolling:opacity-100 pointer-coarse:opacity-60",
        orientation === "vertical" &&
          "top-0 bottom-0 end-0.5 w-2 justify-center",
        orientation === "horizontal" &&
          "bottom-0.5 inset-x-0 h-2 flex-col justify-center",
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
