import type { ComponentProps, CSSProperties } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { cn } from "@perpix/ui/lib/utils";

const mediaFrameVariants = cva(
  "relative isolate flex w-full min-w-0 items-center justify-center overflow-hidden rounded-card forced-colors:border forced-colors:border-[CanvasText] data-selected:ring-2 data-selected:ring-primary [&>img]:size-full [&>video]:size-full",
  {
    variants: {
      status: {
        ready: "bg-night",
        loading: "bg-muted",
        empty: "border border-border bg-muted/50",
        error: "border border-destructive/30 bg-destructive/5",
      },
      fit: {
        cover: "[&>img]:object-cover [&>video]:object-cover",
        contain: "[&>img]:object-contain [&>video]:object-contain",
      },
    },
    defaultVariants: { status: "ready", fit: "cover" },
  },
);

type MediaFrameProps = ComponentProps<"div"> &
  VariantProps<typeof mediaFrameVariants> & {
    /** Width over height. The space is kept before the media arrives, so nothing jumps. */
    ratio?: number;
    selected?: boolean;
  };

/** The one frame for a photo or a video: ready, loading, empty or failed. */
function MediaFrame({
  className,
  status = "ready",
  fit = "cover",
  ratio,
  selected,
  style,
  children,
  ...props
}: MediaFrameProps) {
  const resolvedStatus = status ?? "ready";
  const frameStyle: CSSProperties = ratio
    ? { aspectRatio: String(ratio), ...style }
    : { ...style };
  return (
    <div
      data-slot="media-frame"
      data-status={resolvedStatus}
      data-selected={selected ? "" : undefined}
      aria-busy={resolvedStatus === "loading" ? "true" : undefined}
      className={cn(mediaFrameVariants({ status: resolvedStatus, fit }), className)}
      style={frameStyle}
      {...props}
    >
      {resolvedStatus === "loading" ? (
        <Skeleton
          data-slot="media-frame-skeleton"
          variant="subtle"
          className="absolute inset-0 -z-1 size-full rounded-none"
        />
      ) : null}
      {children}
    </div>
  );
}

const mediaFrameActionsVariants = cva(
  "pointer-events-none absolute inset-x-2 flex flex-wrap items-center justify-end gap-2 [&>*]:pointer-events-auto",
  {
    variants: { side: { top: "top-2", bottom: "bottom-2" } },
    defaultVariants: { side: "bottom" },
  },
);

type MediaFrameActionsProps = ComponentProps<"div"> &
  VariantProps<typeof mediaFrameActionsVariants>;

/** Buttons over the media. Use `Button variant="clear"`; it reads over any picture. */
function MediaFrameActions({
  className,
  side = "bottom",
  ...props
}: MediaFrameActionsProps) {
  return (
    <div
      data-slot="media-frame-actions"
      data-side={side}
      className={cn(mediaFrameActionsVariants({ side }), className)}
      {...props}
    />
  );
}

export {
  MediaFrame,
  MediaFrameActions,
  // oxlint-disable-next-line react/only-export-components
  mediaFrameVariants,
  type MediaFrameActionsProps,
  type MediaFrameProps,
};
