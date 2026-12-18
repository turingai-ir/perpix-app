import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import { ChevronDownIcon } from "@animateicons/react/lucide";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import {
  pulseChildIcons,
  triggerChildIcons,
} from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";

const accordionVariants = cva(
  "flex w-full flex-col overflow-hidden forced-colors:border forced-colors:border-[CanvasText]",
  {
    variants: {
      variant: {
        default:
          "divide-y divide-border/50 rounded-card bg-card text-card-foreground shadow-raised",
        plain: "divide-y divide-border/60 bg-transparent text-foreground",
        glass:
          "divide-y divide-foreground/10 rounded-card glass text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

type AccordionProps = AccordionPrimitive.Root.Props &
  VariantProps<typeof accordionVariants>;

/**
 * Collapsible section stack built on Base UI `Accordion`, ideal for studio inspector
 * panels, settings groups, and FAQs.
 */
function Accordion({
  className,
  variant = "default",
  ...props
}: AccordionProps) {
  const resolvedVariant = variant ?? "default";

  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      data-variant={resolvedVariant}
      className={cn(accordionVariants({ variant: resolvedVariant }), className)}
      {...props}
    />
  );
}

type AccordionItemProps = AccordionPrimitive.Item.Props;

function AccordionItem({ className, ...props }: AccordionItemProps) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn("flex flex-col", className)}
      {...props}
    />
  );
}

type AccordionTriggerProps = AccordionPrimitive.Trigger.Props & {
  /** Triggers selection haptic feedback when toggled (defaults to true) */
  haptic?: boolean;
};

function AccordionTrigger({
  className,
  children,
  haptic = true,
  onClick,
  onMouseEnter,
  onMouseLeave,
  onPointerDown,
  onPointerCancel,
  ...props
}: AccordionTriggerProps) {
  return (
    <AccordionPrimitive.Header
      data-slot="accordion-header"
      className="m-0 flex"
    >
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        onClick={(event) => {
          if (haptic) triggerHaptic("selection");
          onClick?.(event);
        }}
        onMouseEnter={(event) => {
          if (!props.disabled) triggerChildIcons(event.currentTarget, true);
          onMouseEnter?.(event);
        }}
        onMouseLeave={(event) => {
          triggerChildIcons(event.currentTarget, false);
          onMouseLeave?.(event);
        }}
        onPointerDown={(event) => {
          if (!props.disabled && event.pointerType !== "mouse") {
            pulseChildIcons(event.currentTarget);
          }
          onPointerDown?.(event);
        }}
        onPointerCancel={(event) => {
          if (event.pointerType !== "mouse") {
            triggerChildIcons(event.currentTarget, false);
          }
          onPointerCancel?.(event);
        }}
        className={cn(
          "group/accordion-trigger flex min-h-10 flex-1 cursor-default items-center justify-between gap-3 px-4 py-3 text-start text-subhead font-semibold text-foreground focus-ring transition-colors duration-(--duration-tap) outline-none select-none hover-capable:hover:bg-foreground/4 motion-reduce:transition-none pointer-coarse:min-h-touch-lg data-disabled:pointer-events-none data-disabled:opacity-60",
          className,
        )}
        {...props}
      >
        <span className="min-w-0 flex-1">{children}</span>
        <ChevronDownIcon
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground transition-transform duration-(--duration-press) ease-(--ease-spring) group-data-panel-open/accordion-trigger:rotate-180 motion-reduce:transition-none"
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

type AccordionContentProps = AccordionPrimitive.Panel.Props;

function AccordionContent({
  className,
  children,
  ...props
}: AccordionContentProps) {
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      className={cn(
        "h-(--accordion-panel-height) overflow-hidden text-body text-muted-foreground transition-[height] duration-(--duration-enter) ease-(--ease-spring) data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      <div className="px-4 pt-1 pb-4">{children}</div>
    </AccordionPrimitive.Panel>
  );
}

export {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  accordionVariants,
};
export type {
  AccordionContentProps,
  AccordionItemProps,
  AccordionProps,
  AccordionTriggerProps,
};
