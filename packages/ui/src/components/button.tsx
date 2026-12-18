import type { ReactNode } from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircleIcon } from "@animateicons/react/lucide";
import { cn } from "@perpix/ui/lib/utils";
import { triggerHaptic, type HapticFeedbackType } from "@perpix/ui/lib/haptic";
import {
  pulseChildIcons,
  triggerChildIcons,
} from "@perpix/ui/lib/icon-animation";

/*
 * Glass buttons (control radius: works for both B2C and dense B2B screens).
 * Variants:
 *  - glass: neutral translucent glass (default)
 *  - tinted: primary action (brand violet liquid tint)
 *  - brand: hero gradient liquid glass
 *  - success: emerald positive action
 *  - destructive: red warning/danger action
 *  - outline: crisp crystal glass with subtle fill
 *  - subtle: low-contrast frosted glass for toolbars
 *  - ghost: no surface at rest, so secondary tools do not compete with the content; a tint when pressed or on
 *  - plain: text-only with hover tint
 *
 * Shapes:
 *  - rounded: control radius (default)
 *  - pill: full round radius (FAB, pill bars, media controls)
 *
 * Sizes:
 *  - xs, sm, default, lg, xl
 *  - icon-xs, icon-sm, icon, icon-lg, icon-xl
 */
const buttonVariants = cva(
  "relative inline-flex shrink-0 pressable cursor-pointer items-center justify-center gap-2 align-middle text-body font-semibold whitespace-nowrap focus-ring backdrop-filter-none! transition-[filter,background-color,transform] duration-(--duration-press) select-none disabled:pointer-events-none disabled:not-data-loading:opacity-60 motion-reduce:transition-none data-disabled:pointer-events-none data-disabled:not-data-loading:opacity-60 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        glass: "glass hover-capable:hover:brightness-105 active:brightness-95",
        tinted: "glass-tinted hover-capable:hover:brightness-110 active:brightness-95",
        brand: "glass-brand hover-capable:hover:brightness-110 active:brightness-95",
        success:
          "glass-tinted glass-tint-success hover-capable:hover:brightness-110 active:brightness-95",
        destructive:
          "glass-tinted glass-tint-destructive hover-capable:hover:brightness-110 active:brightness-95",
        outline: "glass-outline active:brightness-95",
        subtle: "glass-subtle active:brightness-95",
        ghost:
          "text-muted-foreground hover-capable:hover:bg-foreground/8 hover-capable:hover:text-foreground active:bg-foreground/12 aria-pressed:bg-primary/14 aria-pressed:text-primary",
        plain:
          "text-primary hover-capable:hover:bg-foreground/6 active:bg-foreground/10 forced-colors:text-[ButtonText]",
      },
      shape: {
        rounded: "rounded-control",
        pill: "rounded-full",
      },
      size: {
        xs: "h-7 px-2 text-caption pointer-coarse:h-touch pointer-coarse:px-3 [&_svg:not([class*='size-'])]:size-4",
        sm: "h-8 px-3 text-footnote pointer-coarse:h-touch pointer-coarse:px-4",
        default: "h-9 px-4 pointer-coarse:h-touch pointer-coarse:px-5",
        lg: "h-10 px-5 text-headline pointer-coarse:h-touch pointer-coarse:px-5",
        xl: "h-12 px-6 text-title-3 pointer-coarse:h-touch-lg [&_svg:not([class*='size-'])]:size-5",
        "icon-xs":
          "size-7 pointer-coarse:size-touch [&_svg:not([class*='size-'])]:size-4",
        "icon-sm": "size-8 pointer-coarse:size-touch",
        icon: "size-9 pointer-coarse:size-touch",
        "icon-lg": "size-10 pointer-coarse:size-touch",
        "icon-xl":
          "size-12 pointer-coarse:size-touch-lg [&_svg:not([class*='size-'])]:size-6",
      },
    },
    defaultVariants: { variant: "glass", shape: "rounded", size: "default" },
  },
);

type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    /** Whether the button is in an active loading state with a spinner */
    loading?: boolean;
    /** Optional text replacement to display while loading */
    loadingText?: ReactNode;
    /** Physical haptic feedback on tap; defaults to calibrated feedback for brand, tinted & destructive */
    haptic?: HapticFeedbackType | boolean;
  };

function Button({
  className,
  variant,
  shape,
  size,
  loading = false,
  loadingText,
  disabled,
  focusableWhenDisabled,
  children,
  haptic,
  onClick,
  onMouseEnter,
  onMouseLeave,
  onPointerDown,
  onPointerCancel,
  ...props
}: ButtonProps) {
  const isDisabled = Boolean(disabled || loading);

  const handleClick: ButtonPrimitive.Props["onClick"] = (event) => {
    if (isDisabled) return;
    pulseChildIcons(event.currentTarget);
    if (haptic !== false) {
      if (typeof haptic === "string") {
        triggerHaptic(haptic);
      } else if (
        haptic === true ||
        variant === "brand" ||
        variant === "tinted" ||
        variant === "destructive"
      ) {
        triggerHaptic(variant === "destructive" ? "medium" : "light");
      }
    }
    onClick?.(event);
  };

  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant ?? "glass"}
      data-shape={shape ?? "rounded"}
      data-size={size ?? "default"}
      data-loading={loading ? "" : undefined}
      aria-busy={loading ? "true" : undefined}
      disabled={isDisabled}
      focusableWhenDisabled={focusableWhenDisabled ?? loading}
      onClick={handleClick}
      onMouseEnter={(event) => {
        if (!isDisabled) triggerChildIcons(event.currentTarget, true);
        onMouseEnter?.(event);
      }}
      onMouseLeave={(event) => {
        triggerChildIcons(event.currentTarget, false);
        onMouseLeave?.(event);
      }}
      onPointerDown={(event) => {
        if (!isDisabled && event.pointerType !== "mouse") {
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
      className={cn(buttonVariants({ variant, shape, size }), className)}
      {...props}
    >
      {loading ? (
        <LoaderCircleIcon
          aria-hidden="true"
          className="shrink-0 animate-spin text-current motion-reduce:animate-pulse"
        />
      ) : null}
      {loading && loadingText ? loadingText : children}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants, type ButtonProps };
