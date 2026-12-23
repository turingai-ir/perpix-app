import type { ComponentProps } from "react";
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { Button, type ButtonProps } from "@perpix/ui/components/button";
import { cn } from "@perpix/ui/lib/utils";

type AlertDialogProps = AlertDialogPrimitive.Root.Props;

function AlertDialog(props: AlertDialogProps) {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />;
}

type AlertDialogTriggerProps = AlertDialogPrimitive.Trigger.Props;

function AlertDialogTrigger(props: AlertDialogTriggerProps) {
  return (
    <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />
  );
}

type AlertDialogCloseProps = AlertDialogPrimitive.Close.Props;

function AlertDialogClose(props: AlertDialogCloseProps) {
  return (
    <AlertDialogPrimitive.Close data-slot="alert-dialog-close" {...props} />
  );
}

type AlertDialogOverlayProps = AlertDialogPrimitive.Backdrop.Props;

function AlertDialogOverlay({ className, ...props }: AlertDialogOverlayProps) {
  return (
    <AlertDialogPrimitive.Backdrop
      data-slot="alert-dialog-overlay"
      className={cn("fixed inset-0 z-65 glass-scrim motion-fade", className)}
      {...props}
    />
  );
}

const alertDialogVariants = cva(
  "fixed top-1/2 left-1/2 isolate z-65 no-scrollbar flex max-h-[calc(100dvh-2*max(env(safe-area-inset-top,0px),env(safe-area-inset-bottom,0px),1.25rem))] w-[calc(100%-2rem)] motion-pop -translate-x-1/2 -translate-y-1/2 flex-col gap-section overflow-y-auto overscroll-contain rounded-panel p-inset-lg focus-ring outline-none",
  {
    variants: {
      variant: {
        glass:
          "glass [--glass-surface:var(--glass-surface-strong)] [--liquid-fill:color-mix(in_oklch,var(--card)_86%,transparent)]",
        // Opaque: the translucent flat fill lets the page show through a floating surface.
        flat: "glass-flat bg-card",
      },
      size: {
        sm: "max-w-sm",
        default: "max-w-md",
      },
    },
    defaultVariants: {
      variant: "glass",
      size: "sm",
    },
  },
);

type AlertDialogContentProps = AlertDialogPrimitive.Popup.Props &
  VariantProps<typeof alertDialogVariants>;

/**
 * Modal confirmation dialog for destructive or irreversible studio actions.
 * Does not dismiss on outside click; requires explicit action or cancel.
 */
function AlertDialogContent({
  className,
  children,
  variant = "glass",
  size = "sm",
  ...props
}: AlertDialogContentProps) {
  const resolvedVariant = variant ?? "glass";
  const resolvedSize = size ?? "sm";

  return (
    <AlertDialogPrimitive.Portal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Popup
        data-slot="alert-dialog-content"
        data-variant={resolvedVariant}
        data-size={resolvedSize}
        className={cn(
          alertDialogVariants({ variant: resolvedVariant, size: resolvedSize }),
          className,
        )}
        {...props}
      >
        {children}
      </AlertDialogPrimitive.Popup>
    </AlertDialogPrimitive.Portal>
  );
}

type AlertDialogHeaderProps = ComponentProps<"div">;

function AlertDialogHeader({ className, ...props }: AlertDialogHeaderProps) {
  return (
    <div
      data-slot="alert-dialog-header"
      className={cn(
        "flex shrink-0 flex-col gap-1 text-center sm:text-start",
        className,
      )}
      {...props}
    />
  );
}

type AlertDialogFooterProps = ComponentProps<"div">;

function AlertDialogFooter({ className, ...props }: AlertDialogFooterProps) {
  return (
    <div
      data-slot="alert-dialog-footer"
      className={cn(
        "flex shrink-0 flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}

type AlertDialogTitleProps = AlertDialogPrimitive.Title.Props;

function AlertDialogTitle({ className, ...props }: AlertDialogTitleProps) {
  return (
    <AlertDialogPrimitive.Title
      data-slot="alert-dialog-title"
      className={cn("text-title-3 font-semibold text-foreground", className)}
      {...props}
    />
  );
}

type AlertDialogDescriptionProps = AlertDialogPrimitive.Description.Props;

function AlertDialogDescription({
  className,
  ...props
}: AlertDialogDescriptionProps) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      className={cn("text-footnote text-muted-foreground", className)}
      {...props}
    />
  );
}

type AlertDialogActionProps = ButtonProps;

function AlertDialogAction({
  variant = "destructive",
  ...props
}: AlertDialogActionProps) {
  return (
    <Button data-slot="alert-dialog-action" variant={variant} {...props} />
  );
}

type AlertDialogCancelProps = AlertDialogPrimitive.Close.Props &
  Pick<ButtonProps, "variant" | "size">;

function AlertDialogCancel({
  variant = "outline",
  size = "default",
  children,
  ...props
}: AlertDialogCancelProps) {
  return (
    <AlertDialogPrimitive.Close
      data-slot="alert-dialog-cancel"
      render={<Button variant={variant} size={size} />}
      {...props}
    >
      {children}
    </AlertDialogPrimitive.Close>
  );
}

export {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogClose,
  AlertDialogOverlay,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
  alertDialogVariants,
};
export type {
  AlertDialogProps,
  AlertDialogTriggerProps,
  AlertDialogCloseProps,
  AlertDialogOverlayProps,
  AlertDialogContentProps,
  AlertDialogHeaderProps,
  AlertDialogFooterProps,
  AlertDialogTitleProps,
  AlertDialogDescriptionProps,
  AlertDialogActionProps,
  AlertDialogCancelProps,
};
