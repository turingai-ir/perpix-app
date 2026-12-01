import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@perpix/ui/lib/utils";

const backdropVariants = cva(
  "pointer-events-none fixed inset-0 -z-10 select-none",
  {
    variants: {
      variant: {
        mesh: "backdrop-mesh",
        plain: "bg-background",
      },
    },
    defaultVariants: { variant: "mesh" },
  },
);

type BackdropProps = Omit<ComponentProps<"div">, "children"> &
  VariantProps<typeof backdropVariants>;

/**
 * The still, colourful page background that glass chrome refracts. Place it once at the top of a
 * screen (inside an element with `isolate`); it is fixed, decorative and never takes input.
 * A fixed layer, not `background-attachment: fixed`, keeps `backdrop-filter` free of tiling jitter.
 */
function Backdrop({ className, variant = "mesh", ...props }: BackdropProps) {
  const resolvedVariant = variant ?? "mesh";
  return (
    <div
      aria-hidden="true"
      data-slot="backdrop"
      data-variant={resolvedVariant}
      className={cn(backdropVariants({ variant: resolvedVariant }), className)}
      {...props}
    />
  );
}

export { Backdrop, backdropVariants, type BackdropProps };
