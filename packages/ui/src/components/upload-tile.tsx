import type { ComponentProps, ReactNode } from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import {
  CircleAlertIcon,
  LoaderCircleIcon,
  PlusIcon,
  XIcon,
} from "@animateicons/react/lucide";
import { Button } from "@perpix/ui/components/button";
import { withIconAnimation } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";

const uploadTileVariants = cva(
  "flex shrink-0 pressable cursor-pointer items-center justify-center gap-group rounded-control border border-dashed border-foreground/30 bg-foreground/4 text-footnote font-medium text-muted-foreground focus-ring outline-none select-none data-disabled:cursor-not-allowed data-disabled:opacity-55 forced-colors:border-[ButtonText] hover-capable:hover:border-primary/50 hover-capable:hover:text-foreground [&_svg]:size-5 [&_svg]:shrink-0",
  {
    variants: {
      size: {
        icon: "size-touch",
        tile: "size-20 flex-col p-2 text-center text-caption",
        wide: "min-h-16 w-full justify-start px-inset text-start",
      },
    },
    defaultVariants: { size: "tile" },
  },
);

type UploadTileProps = Omit<ButtonPrimitive.Props, "children"> &
  VariantProps<typeof uploadTileVariants> & {
    /** What can be added here. In the `icon` size it is the accessible name. */
    label: string;
    icon?: ReactNode;
  };

/** The place to add a file. It only asks: choosing and uploading belong to the app. */
function UploadTile({
  className,
  size = "tile",
  label,
  icon,
  disabled,
  onMouseEnter,
  onMouseLeave,
  onPointerDown,
  onPointerCancel,
  ...props
}: UploadTileProps) {
  const isIcon = size === "icon";
  return (
    <ButtonPrimitive
      data-slot="upload-tile"
      data-size={size}
      disabled={disabled}
      aria-label={isIcon ? label : undefined}
      {...withIconAnimation(
        { onMouseEnter, onMouseLeave, onPointerDown, onPointerCancel },
        Boolean(disabled),
      )}
      className={cn(uploadTileVariants({ size }), className)}
      {...props}
    >
      {icon ?? <PlusIcon aria-hidden="true" />}
      {isIcon ? null : <span className="wrap-anywhere">{label}</span>}
    </ButtonPrimitive>
  );
}

type UploadItemProps = Omit<ComponentProps<"div">, "children"> & {
  status?: "ready" | "uploading" | "error";
  /** The picture, video or name of the file. */
  children?: ReactNode;
  /** What is happening or what went wrong; read out when it changes. */
  statusLabel?: string;
  /** Shown as a button over a failed file. */
  onRetry?: () => void;
  retryLabel?: string;
  onRemove?: () => void;
  removeLabel?: string;
  disabled?: boolean;
};

/** One added file: ready, on its way, or failed, with a button to take it away. */
function UploadItem({
  className,
  status = "ready",
  children,
  statusLabel,
  onRetry,
  retryLabel,
  onRemove,
  removeLabel,
  disabled,
  ...props
}: UploadItemProps) {
  return (
    <div
      data-slot="upload-item"
      data-status={status}
      className={cn(
        "relative size-20 shrink-0 overflow-hidden rounded-control border border-border bg-muted/50 data-[status=error]:border-destructive/50 [&_img]:size-full [&_img]:object-cover [&_video]:size-full [&_video]:object-cover",
        className,
      )}
      {...props}
    >
      {children}
      {status !== "ready" ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-night/70 p-1 text-center text-caption text-night-foreground">
          {status === "uploading" ? (
            <LoaderCircleIcon
              aria-hidden="true"
              className="size-5 animate-spin motion-reduce:animate-pulse"
            />
          ) : (
            <CircleAlertIcon aria-hidden="true" className="size-5" />
          )}
          {statusLabel ? (
            <span role="status" className="line-clamp-2">
              {statusLabel}
            </span>
          ) : null}
          {status === "error" && onRetry && retryLabel ? (
            <Button
              type="button"
              variant="clear"
              size="xs"
              disabled={disabled}
              onClick={onRetry}
            >
              {retryLabel}
            </Button>
          ) : null}
        </div>
      ) : null}
      {onRemove && removeLabel ? (
        <Button
          type="button"
          variant="clear"
          size="icon-xs"
          aria-label={removeLabel}
          disabled={disabled}
          className="absolute end-1 top-1"
          onClick={onRemove}
        >
          <XIcon aria-hidden="true" />
        </Button>
      ) : null}
    </div>
  );
}

export {
  UploadItem,
  UploadTile,
  // oxlint-disable-next-line react/only-export-components
  uploadTileVariants,
  type UploadItemProps,
  type UploadTileProps,
};
