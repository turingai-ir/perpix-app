import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { XIcon } from "@animateicons/react/lucide";
import { cva, type VariantProps } from "class-variance-authority";
import { Button } from "@perpix/ui/components/button";
import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { cn } from "@perpix/ui/lib/utils";

type PopoverProps = PopoverPrimitive.Root.Props;

function Popover(props: PopoverProps) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

type PopoverTriggerProps = PopoverPrimitive.Trigger.Props;

function PopoverTrigger(props: PopoverTriggerProps) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

type PopoverCloseProps = PopoverPrimitive.Close.Props;

function PopoverClose(props: PopoverCloseProps) {
  return <PopoverPrimitive.Close data-slot="popover-close" {...props} />;
}

const popoverVariants = cva(
  "relative isolate flex max-h-[min(calc(100dvh-2.5rem),var(--available-height,calc(100dvh-2.5rem)))] w-72 max-w-[calc(100vw-1.5rem)] motion-pop flex-col overflow-hidden overscroll-contain rounded-overlay p-inset focus-ring outline-none",
  {
    variants: {
      variant: {
        glass:
          "glass [--glass-surface:var(--glass-surface-strong)] [--liquid-fill:color-mix(in_oklch,var(--card)_86%,transparent)]",
        // Opaque: the translucent flat fill lets the page show through a floating surface.
        flat: "glass-flat bg-card",
      },
    },
    defaultVariants: {
      variant: "glass",
    },
  },
);

type PopoverContentProps = PopoverPrimitive.Popup.Props &
  VariantProps<typeof popoverVariants> &
  Pick<
    PopoverPrimitive.Positioner.Props,
    | "side"
    | "align"
    | "sideOffset"
    | "alignOffset"
    | "collisionPadding"
    | "anchor"
  > & {
    /** Accessible, localized label for the corner close button; omit to hide the button. */
    closeLabel?: string;
  };

function PopoverContent({
  className,
  children,
  variant = "glass",
  side = "bottom",
  align = "center",
  sideOffset = 8,
  alignOffset = 0,
  collisionPadding = 12,
  anchor,
  closeLabel,
  ...props
}: PopoverContentProps) {
  const resolvedVariant = variant ?? "glass";

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        className="z-50"
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
        anchor={anchor}
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          data-variant={resolvedVariant}
          className={cn(
            popoverVariants({ variant: resolvedVariant }),
            closeLabel && "pe-10",
            className,
          )}
          {...props}
        >
          <ScrollArea
            className="flex min-h-0 flex-1 flex-col"
            viewportClassName="h-auto min-h-0 flex-1"
          >
            {children}
          </ScrollArea>
          {closeLabel ? (
            <PopoverPrimitive.Close
              data-slot="popover-close"
              aria-label={closeLabel}
              render={
                <Button
                  variant="plain"
                  size="icon-xs"
                  className="absolute end-3 top-3 text-muted-foreground pointer-coarse:end-2 pointer-coarse:top-2"
                />
              }
            >
              <XIcon aria-hidden="true" />
            </PopoverPrimitive.Close>
          ) : null}
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

type PopoverTitleProps = PopoverPrimitive.Title.Props;

function PopoverTitle({ className, ...props }: PopoverTitleProps) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn("text-headline font-semibold text-foreground", className)}
      {...props}
    />
  );
}

type PopoverDescriptionProps = PopoverPrimitive.Description.Props;

function PopoverDescription({ className, ...props }: PopoverDescriptionProps) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn("text-body text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
  popoverVariants,
  type PopoverCloseProps,
  type PopoverContentProps,
  type PopoverDescriptionProps,
  type PopoverProps,
  type PopoverTitleProps,
  type PopoverTriggerProps,
};
