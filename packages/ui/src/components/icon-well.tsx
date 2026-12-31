import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { HUE_CLASS, type Hue } from "@perpix/ui/lib/hue";
import { cn } from "@perpix/ui/lib/utils";

/*
 * The round seat of a symbol that names a card or a row: a clear fill with a lit edge and a symbol in one colour. A
 * `tone` colours the symbol only, for a status. A `hue` also tints the seat, for the part of the product it stands for
 * (R8); it is always soft, never a solid colour.
 */
const iconWellVariants = cva(
  "grid shrink-0 place-items-center rounded-full border border-glass-edge-light bg-foreground/8 inset-shadow-highlight forced-colors:border-[CanvasText] [&_svg]:shrink-0",
  {
    variants: {
      tone: {
        default: "text-foreground",
        primary: "text-primary",
        success: "text-success",
        warning: "text-warning",
        destructive: "text-destructive",
      },
      size: {
        sm: "size-8 [&_svg]:size-4",
        default: "size-10 [&_svg]:size-5",
        lg: "size-12 [&_svg]:size-6",
      },
    },
    defaultVariants: { tone: "default", size: "default" },
  },
);

type IconWellProps = ComponentProps<"span"> &
  VariantProps<typeof iconWellVariants> & {
    /** The part of the product this stands for. Takes the place of `tone`. */
    hue?: Hue;
  };

function IconWell({ tone, size, hue, className, ...props }: IconWellProps) {
  return (
    <span
      data-slot="icon-well"
      aria-hidden
      data-hue={hue}
      className={cn(
        iconWellVariants({ tone, size }),
        hue && [
          HUE_CLASS[hue],
          "border-(--hue-edge) bg-(--hue-soft) text-(--hue)",
        ],
        className,
      )}
      {...props}
    />
  );
}

export { IconWell, iconWellVariants, type IconWellProps };
