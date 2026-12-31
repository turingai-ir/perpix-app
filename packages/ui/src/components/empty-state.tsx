import type { ComponentProps, ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { IconWell } from "@perpix/ui/components/icon-well";
import type { Hue } from "@perpix/ui/lib/hue";
import { cn } from "@perpix/ui/lib/utils";

const emptyStateVariants = cva(
  "flex w-full min-w-0 flex-col items-center justify-center text-center text-foreground",
  {
    variants: {
      size: {
        default: "gap-block p-inset-lg",
        sm: "gap-group p-inset-sm",
      },
    },
    defaultVariants: { size: "default" },
  },
);

type EmptyStateProps = Omit<ComponentProps<"div">, "title"> &
  VariantProps<typeof emptyStateVariants> & {
    icon?: ReactNode;
    tone?: "default" | "destructive";
    /** The part of the product that is still empty. */
    hue?: Hue;
    title: ReactNode;
    description?: ReactNode;
    /** The one thing to do next, and at most one quieter way out. */
    action?: ReactNode;
  };

/** Says why there is nothing here and what to do about it. */
function EmptyState({
  className,
  size = "default",
  icon,
  tone = "default",
  hue,
  title,
  description,
  action,
  ...props
}: EmptyStateProps) {
  return (
    <div
      data-slot="empty-state"
      data-size={size}
      className={cn(emptyStateVariants({ size }), className)}
      {...props}
    >
      {icon ? (
        <IconWell tone={tone} hue={hue} size={size === "sm" ? "sm" : "lg"}>
          {icon}
        </IconWell>
      ) : null}
      <div className="flex max-w-sm min-w-0 flex-col gap-1">
        <p
          data-slot="empty-state-title"
          className={cn(
            "font-semibold wrap-anywhere",
            size === "sm" ? "text-footnote" : "text-headline",
          )}
        >
          {title}
        </p>
        {description ? (
          <p
            data-slot="empty-state-description"
            className={cn(
              "text-muted-foreground",
              size === "sm" ? "text-caption" : "text-subhead",
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {action ? (
        <div
          data-slot="empty-state-action"
          className="flex flex-wrap items-center justify-center gap-group"
        >
          {action}
        </div>
      ) : null}
    </div>
  );
}

export {
  EmptyState,
  // oxlint-disable-next-line react/only-export-components
  emptyStateVariants,
  type EmptyStateProps,
};
