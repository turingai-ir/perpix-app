import type { ReactNode } from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { CircleNotchIcon } from "@phosphor-icons/react";
import { cn } from "@perpix/ui/lib/utils";
import { triggerHaptic, type HapticFeedbackType } from "@perpix/ui/lib/haptic";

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
  "relative inline-flex shrink-0 align-middle pressable items-center justify-center gap-2 text-body font-semibold whitespace-nowrap focus-ring transition-[filter,background-color,transform] duration-(--duration-press) select-none motion-reduce:transition-none disabled:pointer-events-none disabled:opacity-45 data-disabled:pointer-events-none data-disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5",
  {
    variants: {
      variant: {
        glass: "glass hover:brightness-105 active:brightness-95",
        tinted: "glass-tinted hover:brightness-110 active:brightness-95",
        brand: "glass-brand hover:brightness-110 active:brightness-95",
        success:
          "glass-tinted glass-tint-success hover:brightness-110 active:brightness-95",
        destructive:
          "glass-tinted glass-tint-destructive hover:brightness-110 active:brightness-95",
        outline: "glass-outline active:brightness-95",
        subtle: "glass-subtle active:brightness-95",
        plain:
          "text-primary hover:bg-foreground/6 active:bg-foreground/10 forced-colors:text-[ButtonText]",
      },
      shape: {
        rounded: "rounded-control",
        pill: "rounded-full",
      },
      size: {
        xs: "h-7 px-2.5 text-caption pointer-coarse:h-11 pointer-coarse:px-3.5 [&_svg:not([class*='size-'])]:size-3.5",
        sm: "h-8 px-3.5 text-footnote pointer-coarse:h-11 pointer-coarse:px-4",
        default: "h-10 px-5 pointer-coarse:h-11 pointer-coarse:px-5",
        lg: "h-12 px-6 text-headline pointer-coarse:h-12",
        xl: "h-14 px-8 text-title-3 pointer-coarse:h-14 [&_svg:not([class*='size-'])]:size-5.5",
        "icon-xs":
          "size-7 pointer-coarse:size-11 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-sm": "size-8 pointer-coarse:size-11",
        icon: "size-10 pointer-coarse:size-11",
        "icon-lg": "size-12 pointer-coarse:size-12",
        "icon-xl":
          "size-14 pointer-coarse:size-14 [&_svg:not([class*='size-'])]:size-6",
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
  ...props
}: ButtonProps) {
  const isDisabled = Boolean(disabled || loading);

  const handleClick: ButtonPrimitive.Props["onClick"] = (event) => {
    if (isDisabled) return;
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
      className={cn(buttonVariants({ variant, shape, size }), className)}
      {...props}
    >
      {loading ? (
        <CircleNotchIcon
          aria-hidden="true"
          className="shrink-0 animate-spin text-current motion-reduce:animate-pulse"
        />
      ) : null}
      {loading && loadingText ? loadingText : children}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants, type ButtonProps };
