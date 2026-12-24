import type { ReactNode } from "react";
import { Toast as ToastPrimitive } from "@base-ui/react/toast";
import { cva, type VariantProps } from "class-variance-authority";
import {
  CircleCheckIcon,
  InfoIcon,
  CircleAlertIcon,
  CircleXIcon,
  XIcon,
} from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { cn } from "@perpix/ui/lib/utils";
import { withIconAnimation } from "@perpix/ui/lib/icon-animation";

const useToastManager = ToastPrimitive.useToastManager;
const createToastManager = ToastPrimitive.createToastManager;

/** Global toast manager instance for imperative toast calls outside or inside React. */
const globalToastManager = createToastManager();

type ToastVariant = "default" | "success" | "destructive" | "warning" | "info";

type ToastActionOption = {
  label: string;
  onClick: () => void;
};

type ToastOptions = {
  description?: ReactNode;
  variant?: ToastVariant;
  /** Auto-remove timeout in milliseconds. Set to 0 to disable auto-dismiss. Defaults to 5000. */
  duration?: number;
  action?: ToastActionOption;
  closeLabel?: string;
  onClose?: () => void;
};

type ToastItemData = {
  variant?: ToastVariant;
  action?: ToastActionOption;
  closeLabel?: string;
};

const statusIconMap: Partial<
  Record<ToastVariant, { Icon: typeof CircleCheckIcon; className: string }>
> = {
  success: { Icon: CircleCheckIcon, className: "text-success" },
  destructive: { Icon: CircleXIcon, className: "text-destructive" },
  warning: { Icon: CircleAlertIcon, className: "text-warning" },
  info: { Icon: InfoIcon, className: "text-info" },
};

const progressVariantClasses: Record<ToastVariant, string> = {
  default: "bg-primary/75",
  success: "bg-success",
  destructive: "bg-destructive",
  warning: "bg-warning",
  info: "bg-info",
};

/**
 * Imperative toast function to trigger notifications from anywhere.
 */
const toast = (title: ReactNode, options?: ToastOptions) => {
  const variant = options?.variant ?? "default";
  triggerHaptic(variant === "destructive" ? "medium" : "light");
  return globalToastManager.add({
    title,
    description: options?.description,
    timeout: options?.duration !== undefined ? options.duration : 5000,
    onClose: options?.onClose,
    data: {
      variant,
      action: options?.action,
      closeLabel: options?.closeLabel,
    } satisfies ToastItemData,
  });
};

toast.success = (title: ReactNode, options?: Omit<ToastOptions, "variant">) =>
  toast(title, { ...options, variant: "success" });

toast.error = (title: ReactNode, options?: Omit<ToastOptions, "variant">) =>
  toast(title, { ...options, variant: "destructive" });

toast.warning = (title: ReactNode, options?: Omit<ToastOptions, "variant">) =>
  toast(title, { ...options, variant: "warning" });

toast.info = (title: ReactNode, options?: Omit<ToastOptions, "variant">) =>
  toast(title, { ...options, variant: "info" });

toast.dismiss = (id?: string) => globalToastManager.close(id);

toast.promise = async <T,>(
  promise: Promise<T>,
  messages: {
    loading: ReactNode;
    success: ReactNode | ((data: T) => ReactNode);
    error: ReactNode | ((err: unknown) => ReactNode);
  },
  options?: Omit<ToastOptions, "variant">,
): Promise<T> => {
  const id = toast(messages.loading, {
    ...options,
    variant: "info",
    duration: 0,
  });
  const timeout = options?.duration !== undefined ? options.duration : 5000;
  try {
    const data = await promise;
    const successTitle =
      typeof messages.success === "function"
        ? messages.success(data)
        : messages.success;
    globalToastManager.update(id, {
      title: successTitle,
      timeout,
      data: {
        variant: "success",
        action: options?.action,
        closeLabel: options?.closeLabel,
      } satisfies ToastItemData,
    });
    return data;
  } catch (err) {
    const errorTitle =
      typeof messages.error === "function"
        ? messages.error(err)
        : messages.error;
    globalToastManager.update(id, {
      title: errorTitle,
      timeout,
      data: {
        variant: "destructive",
        action: options?.action,
        closeLabel: options?.closeLabel,
      } satisfies ToastItemData,
    });
    throw err;
  }
};

function ToastProvider({
  limit = 4,
  toastManager = globalToastManager,
  ...props
}: ToastPrimitive.Provider.Props) {
  return (
    <ToastPrimitive.Provider
      data-slot="toast-provider"
      limit={limit}
      toastManager={toastManager}
      {...props}
    />
  );
}

function ToastPortal(props: ToastPrimitive.Portal.Props) {
  return <ToastPrimitive.Portal data-slot="toast-portal" {...props} />;
}

type ToastViewportProps = ToastPrimitive.Viewport.Props & {
  /**
   * When true (default), collapses multiple toasts into an iOS-style stacked deck at the bottom.
   * Expands into a full list on hover or focus-within.
   */
  stacked?: boolean;
};

function ToastViewport({
  className,
  stacked = true,
  ...props
}: ToastViewportProps) {
  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      data-stacked={stacked ? "" : undefined}
      className={cn(
        "group/toast-viewport has-([[data-slot=toast]]:pointer-events-auto) pointer-events-none fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-100 flex flex-col-reverse gap-2 sm:start-auto sm:w-full sm:max-w-104",
        stacked
          ? "h-20 focus-within:h-auto hover-capable:hover:h-auto data-expanded:h-auto"
          : "max-h-dvh",
        className,
      )}
      {...props}
    />
  );
}

const toastVariants = cva(
  "group/toast pointer-events-auto relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-card glass p-inset-sm text-foreground shadow-modal focus-ring transition-[transform,opacity] duration-(--duration-enter) ease-(--ease-spring) outline-none data-ending-style:translate-y-4 data-ending-style:scale-90 data-ending-style:opacity-0 data-starting-style:translate-y-4 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-[opacity] motion-reduce:duration-(--duration-exit)",
  {
    variants: {
      variant: {
        default: "",
        success: "",
        destructive: "",
        info: "",
        warning: "",
      },
      stacked: {
        true: [
          "absolute inset-x-0 bottom-0 mx-auto",
          "translate-y-[calc(var(--toast-index,0)*-10px)]",
          "scale-[calc(1-var(--toast-index,0)*0.05)]",
          "opacity-[calc(1-var(--toast-index,0)*0.22)]",
          "z-[calc(100-var(--toast-index,0))]",
          "data-limited:pointer-events-none data-limited:scale-90 data-limited:opacity-0",
          "group-hover/toast-viewport:relative group-hover/toast-viewport:translate-y-0 group-hover/toast-viewport:scale-100 group-hover/toast-viewport:opacity-100",
          "group-focus-within/toast-viewport:relative group-focus-within/toast-viewport:translate-y-0 group-focus-within/toast-viewport:scale-100 group-focus-within/toast-viewport:opacity-100",
          "group-data-expanded/toast-viewport:relative group-data-expanded/toast-viewport:translate-y-0 group-data-expanded/toast-viewport:scale-100 group-data-expanded/toast-viewport:opacity-100",
        ],
        false: "relative",
      },
    },
    defaultVariants: {
      variant: "default",
      stacked: false,
    },
  },
);

type ToastProps = Omit<ToastPrimitive.Root.Props, "toast"> &
  VariantProps<typeof toastVariants> & {
    toast?: ToastPrimitive.Root.Props["toast"];
  };

function Toast({
  className,
  variant = "default",
  stacked = false,
  toast,
  ...props
}: ToastProps) {
  const resolvedToast: ToastPrimitive.Root.Props["toast"] = toast ?? {
    id: "toast-standalone",
  };
  const resolvedVariant = variant ?? "default";

  return (
    <ToastPrimitive.Root
      data-slot="toast"
      data-variant={resolvedVariant}
      toast={resolvedToast}
      className={cn(
        toastVariants({ variant: resolvedVariant, stacked }),
        className,
      )}
      {...props}
    />
  );
}

function ToastTitle({ className, ...props }: ToastPrimitive.Title.Props) {
  return (
    <ToastPrimitive.Title
      data-slot="toast-title"
      className={cn("text-headline font-semibold text-foreground", className)}
      {...props}
    />
  );
}

function ToastDescription({
  className,
  ...props
}: ToastPrimitive.Description.Props) {
  return (
    <ToastPrimitive.Description
      data-slot="toast-description"
      className={cn("text-body text-muted-foreground", className)}
      {...props}
    />
  );
}

type ToastCloseProps = ToastPrimitive.Close.Props & {
  /** Accessible, localized label for the close button. Defaults to "بستن". */
  closeLabel?: string;
};

function ToastClose({
  className,
  closeLabel = "بستن",
  "aria-label": ariaLabel,
  onClick,
  onMouseEnter,
  onMouseLeave,
  onPointerDown,
  onPointerCancel,
  ...props
}: ToastCloseProps) {
  return (
    <ToastPrimitive.Close
      data-slot="toast-close"
      aria-label={ariaLabel ?? closeLabel}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(e);
      }}
      {...withIconAnimation({
        onMouseEnter,
        onMouseLeave,
        onPointerDown,
        onPointerCancel,
      })}
      className={cn(
        "relative shrink-0 pressable rounded-control p-1 text-muted-foreground focus-ring transition-colors hover-capable:hover:text-foreground pointer-coarse:before:absolute pointer-coarse:before:-inset-2 pointer-coarse:before:min-h-touch pointer-coarse:before:min-w-touch",
        className,
      )}
      {...props}
    >
      <XIcon aria-hidden="true" className="size-4" />
    </ToastPrimitive.Close>
  );
}

function ToastAction({
  className,
  onClick,
  ...props
}: ToastPrimitive.Action.Props) {
  return (
    <ToastPrimitive.Action
      data-slot="toast-action"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(e);
      }}
      className={cn(
        "shrink-0 focus-ring pointer-coarse:min-h-touch",
        className,
      )}
      {...props}
    />
  );
}

type ToastProgressProps = {
  /** Duration of auto-remove timer in milliseconds. Defaults to 5000. */
  duration?: number;
  variant?: ToastVariant;
  className?: string;
};

/**
 * Visual countdown progress bar indicating time remaining before auto-remove.
 * Pauses automatically when hovered or focused.
 */
function ToastProgress({
  duration = 5000,
  variant = "default",
  className,
}: ToastProgressProps) {
  if (duration <= 0) return null;
  return (
    <div
      data-slot="toast-progress"
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-0 h-1 overflow-hidden bg-foreground/12",
        className,
      )}
    >
      <div
        className={cn(
          "size-full animate-[toast-countdown_linear_forwards] group-focus-within/toast-viewport:[animation-play-state:paused] group-hover/toast-viewport:[animation-play-state:paused] motion-reduce:animate-none ltr:origin-left rtl:origin-right",
          progressVariantClasses[variant],
        )}
        style={{ animationDuration: `${duration}ms` }}
      />
    </div>
  );
}

function ToastStatusIcon({ variant }: { variant: ToastVariant }) {
  const entry = statusIconMap[variant];
  if (!entry) return null;
  const { Icon, className } = entry;
  return (
    <Icon
      size={20}
      aria-hidden="true"
      className={cn("mt-1 shrink-0", className)}
    />
  );
}

type ToasterProps = {
  /** When true (default), collapses multiple toasts into an iOS-style stacked deck at the bottom. */
  stacked?: boolean;
  /** Maximum visible toasts at once. Defaults to 4. */
  limit?: number;
  /** Default auto-remove timeout in milliseconds. Defaults to 5000. */
  timeout?: number;
  /** Whether to show a countdown progress bar on auto-dismissing toasts. Defaults to true. */
  showProgress?: boolean;
  /** Default accessible label for the toast close button. Defaults to "بستن". */
  closeLabel?: string;
  className?: string;
};

function ToasterView({
  stacked = true,
  showProgress = true,
  closeLabel = "بستن",
  className,
}: Pick<
  ToasterProps,
  "stacked" | "showProgress" | "closeLabel" | "className"
>) {
  const manager = useToastManager();

  return (
    <ToastPortal>
      <ToastViewport stacked={stacked} className={className}>
        {manager.toasts.map((item) => {
          const data = item.data as ToastItemData | undefined;
          const variant =
            data?.variant ??
            (item.type as ToastVariant | undefined) ??
            "default";
          const action = data?.action;
          const duration = item.timeout ?? 5000;

          return (
            <Toast
              key={item.id}
              toast={item}
              variant={variant}
              stacked={stacked}
            >
              <div className="flex min-w-0 flex-1 items-start gap-2">
                <ToastStatusIcon variant={variant} />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <ToastTitle>{item.title}</ToastTitle>
                  {item.description ? (
                    <ToastDescription>{item.description}</ToastDescription>
                  ) : null}
                </div>
              </div>

              {action ? (
                <ToastAction
                  render={<Button variant="glass" size="xs" />}
                  onClick={action.onClick}
                >
                  {action.label}
                </ToastAction>
              ) : null}

              <ToastClose closeLabel={data?.closeLabel ?? closeLabel} />
              {showProgress && duration > 0 ? (
                <ToastProgress duration={duration} variant={variant} />
              ) : null}
            </Toast>
          );
        })}
      </ToastViewport>
    </ToastPortal>
  );
}

/**
 * Drop-in notification container to place in root layout.
 * Automatically renders toasts triggered via `toast()` with stacked deck, auto-remove, and icons.
 */
function Toaster({
  stacked = true,
  limit = 4,
  timeout = 5000,
  showProgress = true,
  closeLabel = "بستن",
  className,
}: ToasterProps) {
  return (
    <ToastProvider
      toastManager={globalToastManager}
      limit={limit}
      timeout={timeout}
    >
      <ToasterView
        stacked={stacked}
        showProgress={showProgress}
        closeLabel={closeLabel}
        className={className}
      />
    </ToastProvider>
  );
}

export {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  Toaster,
  ToastPortal,
  ToastProgress,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  globalToastManager,
  toast,
  toastVariants,
  useToastManager,
  type ToastActionOption,
  type ToastCloseProps,
  type ToastOptions,
  type ToastProgressProps,
  type ToastProps,
  type ToastVariant,
  type ToastViewportProps,
  type ToasterProps,
};
