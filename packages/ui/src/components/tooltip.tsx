import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@perpix/ui/lib/utils";

/* Tooltips supplement a visible or aria-label name; never put the only label of a control here. */
type TooltipProviderProps = TooltipPrimitive.Provider.Props;

function TooltipProvider({ delay = 400, ...props }: TooltipProviderProps) {
  return <TooltipPrimitive.Provider delay={delay} {...props} />;
}

type TooltipProps = TooltipPrimitive.Root.Props;

function Tooltip(props: TooltipProps) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />;
}

type TooltipTriggerProps = TooltipPrimitive.Trigger.Props;

function TooltipTrigger(props: TooltipTriggerProps) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

const tooltipVariants = cva(
  "max-w-[min(16rem,calc(100vw-1rem))] motion-pop rounded-control px-2 py-1 text-footnote wrap-break-word shadow-overlay pointer-coarse:hidden",
  {
    variants: {
      variant: {
        night:
          "border border-transparent bg-night text-night-foreground dark:border-glass-edge-light forced-colors:border-[CanvasText]",
        glass:
          "glass text-foreground forced-colors:border forced-colors:border-[CanvasText]",
      },
    },
    defaultVariants: {
      variant: "night",
    },
  },
);

type TooltipContentProps = TooltipPrimitive.Popup.Props &
  VariantProps<typeof tooltipVariants> &
  Pick<
    TooltipPrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "collisionPadding"
  >;

function TooltipContent({
  className,
  variant = "night",
  side = "top",
  align = "center",
  sideOffset = 6,
  alignOffset = 0,
  collisionPadding = 8,
  ...props
}: TooltipContentProps) {
  const resolvedVariant = variant ?? "night";

  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        className="z-50"
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        collisionPadding={collisionPadding}
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          data-variant={resolvedVariant}
          className={cn(
            tooltipVariants({ variant: resolvedVariant }),
            className,
          )}
          {...props}
        />
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  );
}

export {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  tooltipVariants,
  type TooltipContentProps,
  type TooltipProps,
  type TooltipProviderProps,
  type TooltipTriggerProps,
};
