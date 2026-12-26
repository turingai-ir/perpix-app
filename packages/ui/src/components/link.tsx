import type { MouseEvent, ReactNode } from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { ArrowUpRightIcon } from "@animateicons/react/lucide";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";

const linkVariants = cva(
  "relative inline-flex cursor-pointer items-center gap-1 rounded-control font-medium focus-ring transition-[color,background-color,opacity,transform] duration-(--duration-tap) ease-(--ease-spring) motion-reduce:transition-none pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-touch pointer-coarse:before:min-w-touch [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "text-primary active:opacity-80 forced-colors:text-[LinkText] hover-capable:hover:text-primary/85",
        muted:
          "text-muted-foreground active:opacity-80 forced-colors:text-[LinkText] hover-capable:hover:text-foreground",
        foreground:
          "text-foreground active:opacity-80 forced-colors:text-[LinkText] hover-capable:hover:text-primary",
        destructive:
          "text-destructive active:opacity-80 forced-colors:text-[LinkText] hover-capable:hover:text-destructive/85",
        plain:
          "text-inherit active:opacity-65 forced-colors:text-[LinkText] hover-capable:hover:opacity-80",
        glass:
          "pressable glass-subtle px-3 py-1 text-foreground forced-colors:border forced-colors:border-[LinkText] forced-colors:text-[LinkText] pointer-coarse:min-h-touch hover-capable:hover:bg-foreground/10",
      },
      underline: {
        hover: "no-underline underline-offset-4 hover-capable:hover:underline",
        always: "underline underline-offset-4",
        none: "no-underline",
      },
      size: {
        // Nothing to add: `text-inherit` counts as a colour in `cn` and would remove the variant's colour.
        inherit: "",
        xs: "text-caption [&_svg:not([class*='size-'])]:size-3",
        sm: "text-footnote [&_svg:not([class*='size-'])]:size-3",
        default: "text-body",
        lg: "text-headline [&_svg:not([class*='size-'])]:size-4",
      },
    },
    defaultVariants: {
      variant: "default",
      underline: "hover",
      size: "inherit",
    },
  },
);

type LinkProps = useRender.ComponentProps<"a"> &
  VariantProps<typeof linkVariants> & {
    /** Marks the link as external, applying safe `target="_blank"` and `rel` defaults */
    external?: boolean;
    /** Displays a directional external-link icon (`ArrowUpRightIcon`) */
    showExternalIcon?: boolean;
    /** Disables navigation and interaction cleanly with `aria-disabled` */
    disabled?: boolean;
    /** Leading icon slot */
    startIcon?: ReactNode;
    /** Trailing icon slot */
    endIcon?: ReactNode;
    /** Triggers light tactile haptic feedback on click */
    haptic?: boolean;
  };

/**
 * Navigation link supporting inline and floating glass variants, external link safety,
 * disabled states, and direct composition with React Router via Base UI `render` prop.
 */
function Link({
  className,
  variant = "default",
  underline = "hover",
  size = "inherit",
  external = false,
  showExternalIcon = false,
  disabled = false,
  startIcon,
  endIcon,
  haptic,
  render,
  href,
  target,
  rel,
  tabIndex,
  onClick,
  children,
  ...props
}: LinkProps) {
  const resolvedVariant = variant ?? "default";
  const resolvedTarget = target ?? (external ? "_blank" : undefined);
  const resolvedRel =
    rel ?? (resolvedTarget === "_blank" ? "noopener noreferrer" : undefined);
  const shouldHaptic = haptic ?? resolvedVariant === "glass";

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (disabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (shouldHaptic) {
      triggerHaptic("light");
    }
    onClick?.(event);
  };

  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        "data-slot": "link",
        "data-variant": resolvedVariant,
        "data-disabled": disabled ? "true" : undefined,
        "aria-disabled": disabled ? "true" : undefined,
        href: disabled ? undefined : href,
        target: resolvedTarget,
        rel: resolvedRel,
        tabIndex: disabled ? -1 : tabIndex,
        onClick: handleClick,
        ...iconAnimationProps(disabled),
        className: cn(
          linkVariants({ variant: resolvedVariant, underline, size }),
          disabled && "pointer-events-none opacity-60",
          className,
        ),
        children: (
          <>
            {startIcon}
            {children}
            {endIcon}
            {showExternalIcon ? (
              <ArrowUpRightIcon
                className="rtl:-scale-x-100"
                aria-hidden="true"
              />
            ) : null}
          </>
        ),
      } as useRender.ComponentProps<"a">,
      props,
    ),
  });
}

export { Link, linkVariants };
export type { LinkProps };
