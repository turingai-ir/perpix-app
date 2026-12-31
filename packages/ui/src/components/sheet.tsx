import { useRef, type ComponentProps, type Ref, type RefObject } from "react";
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog";
import { XIcon } from "@animateicons/react/lucide";
import { cva, type VariantProps } from "class-variance-authority";
import { Button } from "@perpix/ui/components/button";
import { useSheetDrag } from "@perpix/ui/hooks/use-sheet-drag";
import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { cn } from "@perpix/ui/lib/utils";

/* Sheet = a Base UI dialog that slides from an edge. `bottom` is the mobile default. */
type SheetSide = "bottom" | "top" | "inline-start" | "inline-end";
/** A bottom sheet's height: "partial" floats inset and glassy, "full" meets the edges and is nearly solid. */
type SheetDetent = "partial" | "full";

const sheetVariants = cva(
  "fixed isolate z-50 flex motion-sheet flex-col gap-3 overflow-y-auto overscroll-contain p-inset focus-ring outline-none has-[[data-slot=sheet-body]]:overflow-hidden data-nested:z-65 sm:gap-block sm:p-inset-lg",
  {
    variants: {
      variant: {
        glass: "glass-thick",
        // Opaque: the translucent flat fill lets the page show through a floating surface.
        flat: "glass-flat bg-card",
      },
      side: {
        // Placed by its detent (compoundVariants), above the software keyboard when the app reports one.
        bottom: "",
        top: "inset-x-0 top-0 max-h-[92dvh] rounded-b-panel pt-[max(env(safe-area-inset-top),1.5rem)]",
        "inline-start":
          "inset-y-0 start-0 w-[min(85vw,24rem)] rounded-e-panel pt-[max(env(safe-area-inset-top),1.5rem)] pb-[max(env(safe-area-inset-bottom),1.5rem)]",
        "inline-end":
          "inset-y-0 end-0 w-[min(85vw,24rem)] rounded-s-panel pt-[max(env(safe-area-inset-top),1.5rem)] pb-[max(env(safe-area-inset-bottom),1.5rem)]",
      },
      detent: { partial: "", full: "" },
    },
    compoundVariants: [
      {
        side: "bottom",
        detent: "partial",
        className:
          "inset-x-[max(env(safe-area-inset-left,0px),env(safe-area-inset-right,0px),0.5rem)] bottom-[calc(var(--kb-inset,0px)+max(env(safe-area-inset-bottom,0px),0.5rem))] max-h-[calc(var(--vv-h,100dvh)*0.85)] rounded-panel short:max-h-[calc(var(--vv-h,100dvh)-1rem)] [html[data-keyboard]_&]:bottom-[calc(var(--kb-inset,0px)+0.5rem)]",
      },
      {
        side: "bottom",
        detent: "full",
        // Nearly solid, so there is nothing to blur.
        className:
          "inset-x-0 bottom-[var(--kb-inset,0px)] max-h-[92dvh] rounded-t-panel bg-(--liquid-fill-full) pb-[max(env(safe-area-inset-bottom),1.5rem)] backdrop-filter-none! reduced-transparency:bg-popover",
      },
    ],
    defaultVariants: {
      variant: "glass",
      side: "bottom",
      detent: "partial",
    },
  },
);

type SheetProps = SheetPrimitive.Root.Props;

function Sheet(props: SheetProps) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />;
}

type SheetTriggerProps = SheetPrimitive.Trigger.Props;

function SheetTrigger(props: SheetTriggerProps) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />;
}

type SheetCloseProps = SheetPrimitive.Close.Props;

function SheetClose(props: SheetCloseProps) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />;
}

type SheetOverlayProps = SheetPrimitive.Backdrop.Props;

function SheetOverlay({ className, ...props }: SheetOverlayProps) {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      className={cn("fixed inset-0 z-50 glass-scrim motion-fade", className)}
      {...props}
    />
  );
}

type SheetContentProps = SheetPrimitive.Popup.Props &
  VariantProps<typeof sheetVariants> & {
    side?: SheetSide;
    /** How tall a bottom sheet is meant to be. Default "partial". */
    detent?: SheetDetent;
    /** Whether the page behind is dimmed; off for a sheet that leaves what it is about in view. Default on. */
    scrim?: boolean;
    /** Accessible, localized label for the corner close button; omit to hide the button (provide an explicit SheetClose instead). */
    closeLabel?: string;
    ref?: Ref<HTMLDivElement>;
  };

/* Grab handle of a bottom sheet: swipe down to dismiss (touch-action none keeps the page still). */
function SheetGrabber({
  sheetRef,
}: {
  sheetRef: RefObject<HTMLDivElement | null>;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const handlers = useSheetDrag(sheetRef, () => closeRef.current?.click());
  return (
    <div
      aria-hidden="true"
      className="group -mx-inset -mt-inset flex shrink-0 cursor-grab touch-none items-center justify-center pt-2 pb-1 active:cursor-grabbing sm:-mx-inset-lg sm:-mt-inset-lg sm:pt-3 sm:pb-2 pointer-coarse:min-h-touch"
      {...handlers}
    >
      <span className="h-1 w-11 rounded-full bg-foreground/25 transition-colors group-active:bg-foreground/45 forced-colors:bg-[ButtonText]" />
      <SheetPrimitive.Close ref={closeRef} hidden tabIndex={-1} />
    </div>
  );
}

function SheetContent({
  className,
  children,
  variant = "glass",
  side = "bottom",
  detent = "partial",
  scrim = true,
  closeLabel,
  ref,
  ...props
}: SheetContentProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const resolvedVariant = variant ?? "glass";
  const resolvedSide = side ?? "bottom";
  const resolvedDetent = detent ?? "partial";

  const setRefs = (node: HTMLDivElement | null) => {
    sheetRef.current = node;
    if (typeof ref === "function") {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };

  return (
    <SheetPrimitive.Portal>
      <SheetOverlay className={scrim ? undefined : "bg-transparent!"} />
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        data-side={resolvedSide}
        data-detent={resolvedSide === "bottom" ? resolvedDetent : undefined}
        data-variant={resolvedVariant}
        ref={setRefs}
        className={cn(
          sheetVariants({
            variant: resolvedVariant,
            side: resolvedSide,
            detent: resolvedDetent,
          }),
          className,
        )}
        {...props}
      >
        {resolvedSide === "bottom" ? (
          <SheetGrabber sheetRef={sheetRef} />
        ) : null}
        {children}
        {closeLabel ? (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            aria-label={closeLabel}
            render={
              <Button
                variant="glass"
                size="icon-sm"
                className={cn(
                  "absolute start-4 pointer-coarse:start-2",
                  resolvedSide === "top"
                    ? "top-[max(env(safe-area-inset-top),1rem)]"
                    : "top-4 pointer-coarse:top-2",
                )}
              />
            }
          >
            <XIcon aria-hidden="true" />
          </SheetPrimitive.Close>
        ) : null}
      </SheetPrimitive.Popup>
    </SheetPrimitive.Portal>
  );
}

function SheetHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn(
        "flex shrink-0 flex-col gap-group [[data-slot=sheet-content]:has(>[data-slot=sheet-close])_&]:ps-10 pointer-coarse:[[data-slot=sheet-content][data-side=bottom]:has(>[data-slot=sheet-close])_&]:ps-0",
        className,
      )}
      {...props}
    />
  );
}

function SheetBody({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <ScrollArea
      data-slot="sheet-body"
      // As wide as the sheet and no wider: past its edges the whole sheet could be scrolled sideways.
      className={cn(
        "-mx-inset flex min-h-0 flex-1 flex-col sm:-mx-inset-lg",
        className,
      )}
      viewportClassName="h-auto min-h-0 flex-1 px-inset py-1 sm:px-inset-lg"
      {...props}
    >
      {children}
    </ScrollArea>
  );
}

function SheetFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn(
        "mt-auto flex shrink-0 flex-col gap-group pt-2 *:w-full",
        className,
      )}
      {...props}
    />
  );
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("text-title-3 font-semibold", className)}
      {...props}
    />
  );
}

function SheetDescription({
  className,
  ...props
}: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-body text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetTitle,
  SheetTrigger,
  sheetVariants,
  type SheetCloseProps,
  type SheetContentProps,
  type SheetDetent,
  type SheetOverlayProps,
  type SheetProps,
  type SheetSide,
  type SheetTriggerProps,
};
