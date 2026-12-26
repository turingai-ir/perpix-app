import type { ReactNode } from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { LoaderCircleIcon } from "@animateicons/react/lucide";
import { cn } from "@perpix/ui/lib/utils";
import { triggerHaptic, type HapticFeedbackType } from "@perpix/ui/lib/haptic";
import {
  pulseChildIcons,
  withIconAnimation,
} from "@perpix/ui/lib/icon-animation";

/*
 * Glass buttons, capsule by default (circle for icon sizes). `aria-pressed` is "on/chosen": a soft fill and a
 * primary ring, never a solid tint, which is kept for the one primary action of a screen or sheet.
 * Variants:
 *  - glass: neutral translucent glass (default)
 *  - clear: only over photos and video (no blur, light content on a dim layer)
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
 *  - pill: capsule (default)
 *  - rounded: control radius, for tiles and dense grids
 *
 * Sizes:
 *  - xs, sm, default, lg, xl
 *  - icon-xs, icon-sm, icon, icon-lg, icon-xl
 */
const buttonVariants = cva(
  "relative inline-flex shrink-0 pressable cursor-pointer items-center justify-center gap-2 align-middle text-body font-semibold whitespace-nowrap focus-ring backdrop-filter-none! transition-[filter,background-color,transform] duration-(--duration-press) select-none disabled:pointer-events-none disabled:not-data-loading:opacity-60 motion-reduce:transition-none pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:-inset-y-1 pointer-coarse:before:rounded-[inherit] data-disabled:pointer-events-none data-disabled:not-data-loading:opacity-60 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        glass:
          "glass active:brightness-95 aria-pressed:selected-state hover-capable:hover:brightness-105",
        clear:
          "glass-clear active:brightness-95 aria-pressed:ring-2 aria-pressed:ring-primary aria-pressed:ring-inset",
        tinted:
          "glass-tinted active:brightness-95 hover-capable:hover:brightness-110",
        brand:
          "glass-brand active:brightness-95 hover-capable:hover:brightness-110",
        success:
          "glass-tinted glass-tint-success active:brightness-95 hover-capable:hover:brightness-110",
        destructive:
          "glass-tinted glass-tint-destructive active:brightness-95 hover-capable:hover:brightness-110",
        outline:
          "glass-outline active:brightness-95 aria-pressed:selected-state",
        subtle: "glass-subtle active:brightness-95 aria-pressed:selected-state",
        ghost:
          "text-muted-foreground active:bg-foreground/12 aria-pressed:selected-state hover-capable:hover:bg-foreground/8 hover-capable:hover:text-foreground",
        plain:
          "text-primary active:bg-foreground/10 aria-pressed:selected-state forced-colors:text-[ButtonText] hover-capable:hover:bg-foreground/6",
      },
      shape: {
        rounded: "rounded-control",
        pill: "rounded-full",
      },
      size: {
        xs: "min-h-7 px-2 text-caption pointer-coarse:min-h-touch pointer-coarse:px-3 [&_svg:not([class*='size-'])]:size-4",
        sm: "min-h-8 px-3 text-footnote pointer-coarse:min-h-touch pointer-coarse:px-4",
        default: "min-h-9 px-4 pointer-coarse:min-h-touch pointer-coarse:px-5",
        lg: "min-h-10 px-5 text-headline pointer-coarse:min-h-touch pointer-coarse:px-5",
        xl: "min-h-12 px-6 text-title-3 pointer-coarse:min-h-touch-lg [&_svg:not([class*='size-'])]:size-5",
        "icon-xs":
          "size-7 pointer-coarse:size-touch [&_svg:not([class*='size-'])]:size-4",
        "icon-sm": "size-8 pointer-coarse:size-touch",
        icon: "size-9 pointer-coarse:size-touch",
        "icon-lg": "size-10 pointer-coarse:size-touch",
        "icon-xl":
          "size-12 pointer-coarse:size-touch-lg [&_svg:not([class*='size-'])]:size-6",
      },
    },
    defaultVariants: { variant: "glass", shape: "pill", size: "default" },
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
      data-shape={shape ?? "pill"}
      data-size={size ?? "default"}
      data-loading={loading ? "" : undefined}
      aria-busy={loading ? "true" : undefined}
      disabled={isDisabled}
      focusableWhenDisabled={focusableWhenDisabled ?? loading}
      onClick={handleClick}
      {...withIconAnimation(
        { onMouseEnter, onMouseLeave, onPointerDown, onPointerCancel },
        isDisabled,
      )}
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
