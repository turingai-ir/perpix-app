import type { ReactNode } from "react";

import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@perpix/ui/components/dialog";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@perpix/ui/components/sheet";
import { cn } from "@perpix/ui/lib/utils";
import { useViewportBreakpoint } from "@/shared/hooks";

interface ResponsivePanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  closeLabel: string;
  footer: ReactNode;
  /** Whether it can be closed (close button, Escape, a tap outside); off while work that costs money runs. */
  dismissible?: boolean;
  /**
   * "half": on a phone the sheet takes about 60% of the screen.
   * "tall": on a phone the sheet takes 90% of the screen.
   * Where it is a dialog this changes nothing.
   */
  detent?: "half" | "tall";
  /** Leaves what is behind a phone's sheet undimmed, so a change can be watched as it is made. */
  keepsCanvas?: boolean;
  /** How wide the dialog gets from a tablet up. */
  size?: "default" | "lg";
  /** "side" docks the desktop dialog beside the canvas so live edits stay visible. */
  placement?: "center" | "side";
  children?: ReactNode;
}

/** A bottom sheet on a phone, where the thumb is; a centred or side-docked dialog from a tablet up. */
export function ResponsivePanel({
  open,
  onOpenChange,
  title,
  description,
  closeLabel,
  footer,
  size = "default",
  placement = "center",
  dismissible = true,
  detent,
  keepsCanvas = false,
  children,
}: ResponsivePanelProps) {
  const { md } = useViewportBreakpoint();
  const label = dismissible ? closeLabel : undefined;
  const change = (next: boolean) => {
    if (dismissible || next) onOpenChange(next);
  };

  if (md) {
    const docked = placement === "side";
    return (
      <Dialog open={open} onOpenChange={change} modal={!docked}>
        <DialogContent
          closeLabel={label}
          size={size}
          scrim={!docked && !keepsCanvas}
          className={cn(
            // A phone on its side: as much of the height as there is, for the body.
            "short:max-h-[calc(100dvh-1rem)] short:max-w-2xl",
            docked &&
              "start-4 top-4 right-auto bottom-4 left-auto h-auto max-h-[calc(100dvh-2rem)] w-[min(25rem,calc(100vw-2rem))] max-w-none translate-x-0 translate-y-0",
          )}
        >
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {description ? (
              <DialogDescription className="short:sr-only">
                {description}
              </DialogDescription>
            ) : null}
          </DialogHeader>
          {children ? <DialogBody>{children}</DialogBody> : null}
          <DialogFooter>{footer}</DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Sheet open={open} onOpenChange={change}>
      <SheetContent
        closeLabel={label}
        scrim={!keepsCanvas}
        className={cn(
          "bottom-[var(--kb-inset,0px)]",
          detent === "half" &&
            "max-h-[min(60dvh,calc(var(--vv-h,100dvh)*0.62))]",
          detent === "tall" &&
            "h-[min(90dvh,calc(var(--vv-h,100dvh)*0.9))] max-h-[min(90dvh,calc(var(--vv-h,100dvh)*0.9))]",
        )}
      >
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          {description ? (
            <SheetDescription>{description}</SheetDescription>
          ) : null}
        </SheetHeader>
        {children ? <SheetBody>{children}</SheetBody> : null}
        <SheetFooter>{footer}</SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
