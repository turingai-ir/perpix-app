import type { ComponentProps } from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { XIcon } from "@animateicons/react/lucide";
import { cva, type VariantProps } from "class-variance-authority";
import { Button } from "@perpix/ui/components/button";
import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { cn } from "@perpix/ui/lib/utils";

type DialogProps = DialogPrimitive.Root.Props;

function Dialog(props: DialogProps) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

type DialogTriggerProps = DialogPrimitive.Trigger.Props;

function DialogTrigger(props: DialogTriggerProps) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

type DialogCloseProps = DialogPrimitive.Close.Props;

function DialogClose(props: DialogCloseProps) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

type DialogOverlayProps = DialogPrimitive.Backdrop.Props;

function DialogOverlay({ className, ...props }: DialogOverlayProps) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      className={cn("fixed inset-0 z-65 glass-scrim motion-fade", className)}
      {...props}
    />
  );
}

type DialogSize = "sm" | "default" | "lg" | "xl" | "full" | "screen";

const dialogVariants = cva(
  "fixed top-1/2 left-1/2 isolate z-65 flex max-h-[calc(100dvh-2*max(env(safe-area-inset-top,0px),env(safe-area-inset-bottom,0px),1.25rem))] w-[calc(100%-2rem)] motion-pop -translate-x-1/2 -translate-y-1/2 flex-col gap-section overflow-y-auto overscroll-contain rounded-panel p-inset-lg focus-ring outline-none has-[[data-slot=dialog-body]]:overflow-hidden",
  {
    variants: {
      variant: {
        glass: "glass-thick",
        // Opaque: the translucent flat fill lets the page show through a floating surface.
        flat: "glass-flat bg-card",
        /** No surface of its own: the caller paints the background (immersive viewers). */
        bare: "",
      },
      size: {
        sm: "max-w-sm",
        default: "max-w-md",
        lg: "max-w-lg",
        xl: "max-w-xl",
        full: "max-w-[calc(100vw-2rem)] sm:max-w-3xl",
        screen:
          "top-0 left-0 h-dvh max-h-dvh w-screen max-w-none translate-x-0 translate-y-0 rounded-none p-inset pt-[calc(env(safe-area-inset-top,0px)+0.75rem)] pb-[calc(env(safe-area-inset-bottom,0px)+0.75rem)]",
      },
    },
    defaultVariants: {
      variant: "glass",
      size: "sm",
    },
  },
);

type DialogContentProps = DialogPrimitive.Popup.Props &
  VariantProps<typeof dialogVariants> & {
    /** Accessible, localized label for the corner close button; omit to hide the button. */
    closeLabel?: string;
    /** Max-width size profile for the modal. Defaults to "sm". */
    size?: DialogSize;
    /** Whether to dim the background behind the dialog. Defaults to true. */
    scrim?: boolean;
  };

function DialogContent({
  className,
  children,
  closeLabel,
  variant = "glass",
  size = "sm",
  scrim = true,
  ...props
}: DialogContentProps) {
  const resolvedVariant = variant ?? "glass";
  const resolvedSize = size ?? "sm";

  return (
    <DialogPrimitive.Portal>
      {scrim ? <DialogOverlay /> : null}
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        data-variant={resolvedVariant}
        data-size={resolvedSize}
        className={cn(
          dialogVariants({ variant: resolvedVariant, size: resolvedSize }),
          className,
        )}
        {...props}
      >
        {children}
        {closeLabel ? (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            aria-label={closeLabel}
            render={
              <Button
                variant="glass"
                size="icon-sm"
                // A dialog as large as the screen reaches under the phone's clock.
                className="absolute start-3 top-3 pointer-coarse:start-2 pointer-coarse:top-2 [[data-size=screen]>&]:top-[calc(env(safe-area-inset-top,0px)+0.5rem)]"
              />
            }
          >
            <XIcon aria-hidden="true" />
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  );
}

function DialogHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        "flex shrink-0 flex-col gap-group [[data-slot=dialog-content]:has(>[data-slot=dialog-close])_&]:ps-10",
        className,
      )}
      {...props}
    />
  );
}

function DialogBody({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <ScrollArea
      data-slot="dialog-body"
      className={cn("-mx-inset-lg flex min-h-0 flex-1 flex-col", className)}
      viewportClassName="h-auto min-h-0 flex-1 px-inset-lg py-1"
      {...props}
    >
      {children}
    </ScrollArea>
  );
}

function DialogFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex shrink-0 flex-col gap-group pt-2 *:w-full",
        className,
      )}
      {...props}
    />
  );
}

type DialogTitleProps = DialogPrimitive.Title.Props;

function DialogTitle({ className, ...props }: DialogTitleProps) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-title-3 font-semibold text-foreground", className)}
      {...props}
    />
  );
}

type DialogDescriptionProps = DialogPrimitive.Description.Props;

function DialogDescription({ className, ...props }: DialogDescriptionProps) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-body text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogTitle,
  DialogTrigger,
  dialogVariants,
  type DialogCloseProps,
  type DialogContentProps,
  type DialogDescriptionProps,
  type DialogOverlayProps,
  type DialogProps,
  type DialogSize,
  type DialogTitleProps,
  type DialogTriggerProps,
};
