import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@perpix/ui/lib/utils";

/*
 * The round glass seat of a symbol that names a card or a row. One look everywhere: a clear fill with a lit edge and a
 * symbol in one colour (R8), never a filled colour square. A tone colours the symbol only, for a status.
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
  VariantProps<typeof iconWellVariants>;

function IconWell({ tone, size, className, ...props }: IconWellProps) {
  return (
    <span
      data-slot="icon-well"
      aria-hidden
      className={cn(iconWellVariants({ tone, size }), className)}
      {...props}
    />
  );
}

export { IconWell, iconWellVariants, type IconWellProps };
