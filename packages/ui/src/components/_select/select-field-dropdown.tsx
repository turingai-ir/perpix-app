import type { ReactNode, RefObject } from "react";
import { Combobox as ComboboxPrimitive } from "@base-ui/react/combobox";
import { cn } from "@perpix/ui/lib/utils";

interface SelectFieldDropdownProps {
  anchorRef: RefObject<HTMLDivElement | null>;
  variant: "glass" | "flat";
  children: ReactNode;
  className?: string;
}

export function SelectFieldDropdown({
  anchorRef,
  variant,
  children,
  className,
}: SelectFieldDropdownProps) {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        anchor={anchorRef}
        className="z-50"
        side="bottom"
        align="start"
        sideOffset={6}
        collisionPadding={12}
      >
        <ComboboxPrimitive.Popup
          data-slot="select-field-dropdown"
          data-variant={variant}
          className={cn(
            "relative isolate flex max-h-[min(calc(100dvh-2.5rem),var(--available-height,20rem))] w-(--anchor-width) max-w-[calc(100vw-1.5rem)] min-w-56 motion-pop flex-col overflow-hidden rounded-card shadow-modal focus-ring outline-none forced-colors:border forced-colors:border-[CanvasText]",
            // Without blur the popup must be opaque, or the text behind it shows through.
            variant === "flat" ? "glass-flat bg-card" : "glass",
            className,
          )}
        >
          {children}
        </ComboboxPrimitive.Popup>
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  );
}
