import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@perpix/ui/lib/utils";

/**
 * soft: Liquid Glass with a blurred, saturated backdrop (default).
 * flat: same fill, sheen and rim without backdrop filter. Use over playing video or a canvas being
 * dragged; inside a `data-canvas-busy` ancestor soft turns flat automatically.
 * Floating layers only (toolbar, panel over content); cards and lists stay solid.
 */
type GlassIntensity = "soft" | "flat";

const glassSurfaceVariants = cva("rounded-card", {
  variants: {
    intensity: {
      soft: "glass",
      flat: "glass-flat",
    },
  },
  defaultVariants: {
    intensity: "soft",
  },
});

type GlassSurfaceProps = ComponentProps<"div"> &
  VariantProps<typeof glassSurfaceVariants> & {
    intensity?: GlassIntensity;
  };

function GlassSurface({
  intensity = "soft",
  className,
  ...props
}: GlassSurfaceProps) {
  const resolvedIntensity = intensity ?? "soft";

  return (
    <div
      data-slot="glass-surface"
      data-intensity={resolvedIntensity}
      className={cn(
        glassSurfaceVariants({ intensity: resolvedIntensity }),
        className,
      )}
      {...props}
    />
  );
}

export {
  GlassSurface,
  glassSurfaceVariants,
  type GlassIntensity,
  type GlassSurfaceProps,
};
