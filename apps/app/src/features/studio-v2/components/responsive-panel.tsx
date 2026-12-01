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
import { useViewportBreakpoint } from "@/shared/hooks";

interface ResponsivePanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  closeLabel: string;
  footer: ReactNode;
  /** How wide the dialog gets from a tablet up. */
  size?: "default" | "lg";
  children?: ReactNode;
}

/** A bottom sheet on a phone, where the thumb is; a centred dialog from a tablet up. */
export function ResponsivePanel({
  open,
  onOpenChange,
  title,
  description,
  closeLabel,
  footer,
  size = "default",
  children,
}: ResponsivePanelProps) {
  const { md } = useViewportBreakpoint();

  if (md) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent closeLabel={closeLabel} size={size}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {description ? (
              <DialogDescription>{description}</DialogDescription>
            ) : null}
          </DialogHeader>
          {children ? <DialogBody>{children}</DialogBody> : null}
          <DialogFooter>{footer}</DialogFooter>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent closeLabel={closeLabel}>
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
