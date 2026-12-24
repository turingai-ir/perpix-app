import type { ComponentProps } from "react";

import { cn } from "@perpix/ui/lib/utils";

/** The browser's own colour picker behind a swatch that looks like the others. */
export function ColorInput({
  className,
  ...props
}: Omit<ComponentProps<"input">, "type">) {
  return (
    <input
      type="color"
      className={cn(
        "h-10 w-16 cursor-pointer appearance-none overflow-hidden rounded-control border border-foreground/20 bg-transparent p-0 focus-ring [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0",
        className,
      )}
      {...props}
    />
  );
}
