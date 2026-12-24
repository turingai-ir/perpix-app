import { useState, type ComponentProps, type ReactNode } from "react";
import {
  CircleCheckIcon,
  InfoIcon,
  CircleAlertIcon,
  CircleXIcon,
  XIcon,
} from "@animateicons/react/lucide";
import { cva, type VariantProps } from "class-variance-authority";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { iconAnimationProps } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";

const alertVariants = cva(
  "relative flex w-full items-center gap-3 rounded-card border p-inset text-body transition-[background-color,border-color,opacity] duration-(--duration-press) ease-(--ease-spring) has-[[data-slot=alert-title]]:items-start motion-reduce:transition-none forced-colors:border-[CanvasText] forced-colors:text-[CanvasText]",
  {
    variants: {
      variant: {
        default: "border-border bg-card text-card-foreground shadow-raised",
        info: "border-info/35 bg-[color-mix(in_oklch,var(--info)_12%,var(--card))] text-foreground shadow-raised",
        success:
          "border-success/35 bg-[color-mix(in_oklch,var(--success)_12%,var(--card))] text-foreground shadow-raised",
        warning:
          "border-warning/40 bg-[color-mix(in_oklch,var(--warning)_14%,var(--card))] text-foreground shadow-raised",
        destructive:
          "border-destructive/35 bg-[color-mix(in_oklch,var(--destructive)_12%,var(--card))] text-foreground shadow-raised",
      },
      surface: {
        solid: "",
        glass: "glass shadow-overlay",
      },
    },
    compoundVariants: [
      {
        variant: "default",
        surface: "glass",
        className: "border-glass-edge-light bg-transparent shadow-overlay",
      },
      {
        variant: "info",
        surface: "glass",
        className: "border-info/30 bg-info/12",
      },
      {
        variant: "success",
        surface: "glass",
        className: "border-success/30 bg-success/12",
      },
      {
        variant: "warning",
        surface: "glass",
        className: "border-warning/30 bg-warning/12",
      },
      {
        variant: "destructive",
        surface: "glass",
        className: "border-destructive/30 bg-destructive/12",
      },
    ],
    defaultVariants: {
      variant: "default",
      surface: "solid",
    },
  },
);

type AlertVariant = NonNullable<VariantProps<typeof alertVariants>["variant"]>;

const STATUS_ICONS: Record<
  AlertVariant,
  { Icon: typeof InfoIcon; className: string }
> = {
  default: { Icon: InfoIcon, className: "text-muted-foreground" },
  info: { Icon: InfoIcon, className: "text-info" },
  success: { Icon: CircleCheckIcon, className: "text-success" },
  warning: { Icon: CircleAlertIcon, className: "text-warning" },
  destructive: { Icon: CircleXIcon, className: "text-destructive" },
};

type AlertProps = ComponentProps<"div"> &
  VariantProps<typeof alertVariants> & {
    /** Custom status icon; defaults to the icon matching `variant` */
    icon?: ReactNode;
    /** Hides the status icon */
    hideIcon?: boolean;
    /** Renders a dismiss button when true */
    dismissible?: boolean;
    /** Controlled visibility state */
    open?: boolean;
    /** Uncontrolled initial visibility state (defaults to true) */
    defaultOpen?: boolean;
    /** Callback fired when visibility changes */
    onOpenChange?: (open: boolean) => void;
    /** Localized `aria-label` for the dismiss button */
    closeLabel?: string;
  };

/**
 * Contextual status banner for inline feedback, warnings, and errors with
 * solid and Liquid Glass surfaces, semantic status icons, and dismissible state.
 */
function Alert({
  className,
  variant = "default",
  surface = "solid",
  icon,
  hideIcon = false,
  dismissible = false,
  open: controlledOpen,
  defaultOpen = true,
  onOpenChange,
  closeLabel,
  role,
  children,
  ...props
}: AlertProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const resolvedVariant = variant ?? "default";
  const resolvedSurface = surface ?? "solid";
  const isOpen = controlledOpen ?? uncontrolledOpen;

  if (!isOpen) return null;

  const { Icon, className: iconColorClass } = STATUS_ICONS[resolvedVariant];
  const resolvedRole =
    role ??
    (resolvedVariant === "destructive" || resolvedVariant === "warning"
      ? "alert"
      : "status");

  const handleDismiss = () => {
    triggerHaptic("light");
    if (controlledOpen === undefined) {
      setUncontrolledOpen(false);
    }
    onOpenChange?.(false);
  };

  return (
    <div
      data-slot="alert"
      data-variant={resolvedVariant}
      data-surface={resolvedSurface}
      role={resolvedRole}
      className={cn(
        alertVariants({ variant: resolvedVariant, surface: resolvedSurface }),
        className,
      )}
      {...props}
    >
      {!hideIcon ? (
        <span
          data-slot="alert-icon"
          className={cn(
            "flex size-5 shrink-0 items-center justify-center [&_svg]:size-5",
            iconColorClass,
          )}
        >
          {icon ?? <Icon aria-hidden="true" />}
        </span>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col gap-1">{children}</div>

      {dismissible ? (
        <button
          type="button"
          data-slot="alert-close"
          aria-label={closeLabel}
          onClick={handleDismiss}
          {...iconAnimationProps()}
          className="relative -m-1 flex size-7 shrink-0 pressable items-center justify-center rounded-control text-muted-foreground focus-ring transition-colors duration-(--duration-tap) hover-capable:hover:bg-foreground/8 hover-capable:hover:text-foreground motion-reduce:transition-none pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-touch pointer-coarse:before:min-w-touch"
        >
          <XIcon className="size-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

type AlertTitleProps = ComponentProps<"h4">;

function AlertTitle({ className, ...props }: AlertTitleProps) {
  return (
    <h4
      data-slot="alert-title"
      className={cn(
        "m-0 text-headline font-semibold text-balance text-foreground",
        className,
      )}
      {...props}
    />
  );
}

type AlertDescriptionProps = ComponentProps<"div">;

function AlertDescription({ className, ...props }: AlertDescriptionProps) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "text-footnote text-pretty text-foreground/85",
        className,
      )}
      {...props}
    />
  );
}

type AlertActionProps = ComponentProps<"div">;

function AlertAction({ className, ...props }: AlertActionProps) {
  return (
    <div
      data-slot="alert-action"
      className={cn("mt-2 flex flex-wrap items-center gap-group", className)}
      {...props}
    />
  );
}

export { Alert, AlertAction, AlertDescription, AlertTitle, alertVariants };
export type {
  AlertActionProps,
  AlertDescriptionProps,
  AlertProps,
  AlertTitleProps,
  AlertVariant,
};
