import type { ComponentProps, KeyboardEvent, MouseEvent } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { HUE_CLASS, type Hue } from "@perpix/ui/lib/hue";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";

const cardVariants = cva(
  "relative flex flex-col gap-block rounded-card text-card-foreground transition-[background-color,box-shadow,transform,border-color] duration-(--duration-press) ease-(--ease-spring) motion-reduce:transition-none forced-colors:border forced-colors:border-[CanvasText]",
  {
    variants: {
      variant: {
        default: "bg-card shadow-raised",
        subtle: "bg-muted/60 text-foreground",
        outline: "border border-border bg-card/70",
        glass: "glass text-foreground",
        flat: "glass-flat text-foreground",
      },
      padding: {
        none: "p-0",
        sm: "p-inset-sm",
        default: "p-inset",
        lg: "p-inset-lg",
      },
      interactive: {
        true: "pressable cursor-pointer focus-ring select-none data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-60 pointer-coarse:min-h-touch hover-capable:hover:shadow-overlay",
        false: "",
      },
      selected: {
        true: "ring-2 ring-primary/50",
        false: "",
      },
    },
    defaultVariants: {
      variant: "flat",
      padding: "default",
      interactive: false,
      selected: false,
    },
  },
);

type CardProps = useRender.ComponentProps<"div"> &
  VariantProps<typeof cardVariants> & {
    /** Washes the card softly in the colour of the part of the product it belongs to. */
    hue?: Hue;
    /** Disables interaction on interactive cards */
    disabled?: boolean;
    /** Triggers light tactile haptic feedback on interactive cards (defaults to true) */
    haptic?: boolean;
  };

/**
 * Structured content card, `flat` (Liquid Glass without blur) by default, with `glass` (blurred), `default` (solid), `subtle`,
 * `outline` variants, interactive/selected states,
 * and Base UI `render` prop composition.
 */
function Card({
  className,
  variant = "flat",
  padding = "default",
  interactive = false,
  selected = false,
  disabled = false,
  haptic = true,
  hue,
  render,
  tabIndex,
  onClick,
  ...props
}: CardProps) {
  const resolvedVariant = variant ?? "flat";
  const isInteractive = Boolean(interactive);

  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    if (disabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (isInteractive && haptic) {
      triggerHaptic("light");
    }
    onClick?.(event);
  };

  // A clickable card with no element of its own (`render`) has to act as a button for the keyboard too.
  const actsAsButton = isInteractive && Boolean(onClick) && !render;
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    event.currentTarget.click();
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        "data-slot": "card",
        "data-variant": resolvedVariant,
        "data-hue": hue,
        "data-interactive": isInteractive ? "true" : undefined,
        "data-selected": selected ? "true" : undefined,
        "data-disabled": disabled ? "true" : undefined,
        "aria-disabled": disabled ? "true" : undefined,
        role: actsAsButton ? "button" : undefined,
        tabIndex: disabled ? -1 : (tabIndex ?? (actsAsButton ? 0 : undefined)),
        onKeyDown: actsAsButton ? handleKeyDown : undefined,
        onClick: handleClick,
        ...(isInteractive ? iconAnimationProps(disabled) : {}),
        className: cn(
          cardVariants({
            variant: resolvedVariant,
            padding,
            interactive: isInteractive,
            selected: Boolean(selected),
          }),
          hue && [HUE_CLASS[hue], "hue-wash"],
          className,
        ),
      } as useRender.ComponentProps<"div">,
      props,
    ),
  });
}

type CardHeaderProps = ComponentProps<"div">;

function CardHeader({ className, ...props }: CardHeaderProps) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "grid auto-rows-min grid-rows-[auto_auto] items-start gap-1 has-data-[slot=card-action]:grid-cols-[1fr_auto]",
        className,
      )}
      {...props}
    />
  );
}

type CardTitleProps = ComponentProps<"h3"> & {
  /** The heading level in the page's outline; the look stays the same. */
  as?: "h2" | "h3";
};

function CardTitle({
  className,
  as: Heading = "h3",
  ...props
}: CardTitleProps) {
  return (
    <Heading
      data-slot="card-title"
      className={cn(
        "m-0 text-headline font-semibold text-foreground",
        className,
      )}
      {...props}
    />
  );
}

type CardDescriptionProps = ComponentProps<"p">;

function CardDescription({ className, ...props }: CardDescriptionProps) {
  return (
    <p
      data-slot="card-description"
      className={cn("m-0 text-footnote text-muted-foreground", className)}
      {...props}
    />
  );
}

type CardActionProps = ComponentProps<"div">;

function CardAction({ className, ...props }: CardActionProps) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className,
      )}
      {...props}
    />
  );
}

type CardContentProps = ComponentProps<"div">;

function CardContent({ className, ...props }: CardContentProps) {
  return (
    <div
      data-slot="card-content"
      className={cn("text-body text-foreground", className)}
      {...props}
    />
  );
}

type CardMediaProps = useRender.ComponentProps<"div">;

/** The card's picture area; `render` makes it the card's main control (for example a `<button>`). */
function CardMedia({ className, render, ...props }: CardMediaProps) {
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        "data-slot": "card-media",
        className: cn("overflow-hidden rounded-control bg-muted", className),
      } as useRender.ComponentProps<"div">,
      props,
    ),
  });
}

type CardFooterProps = ComponentProps<"div">;

function CardFooter({ className, ...props }: CardFooterProps) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex flex-wrap items-center gap-group", className)}
      {...props}
    />
  );
}

export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMedia,
  CardTitle,
  cardVariants,
};
export type {
  CardActionProps,
  CardContentProps,
  CardDescriptionProps,
  CardFooterProps,
  CardHeaderProps,
  CardMediaProps,
  CardProps,
  CardTitleProps,
};
