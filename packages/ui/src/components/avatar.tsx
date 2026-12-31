import type { ComponentProps } from "react";
import { Avatar as AvatarPrimitive } from "@base-ui/react/avatar";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@perpix/ui/lib/utils";

const avatarVariants = cva(
  "relative flex shrink-0 overflow-hidden rounded-full border shadow-raised forced-colors:border-[ButtonText]",
  {
    variants: {
      variant: {
        default: "border-foreground/15 bg-muted",
        glass: "glass-flat border-glass-edge-light",
      },
      size: {
        xs: "size-6 text-caption",
        sm: "size-8 text-caption",
        default: "size-10 text-body pointer-coarse:size-touch",
        lg: "size-12 text-headline pointer-coarse:size-14",
        xl: "size-16 text-title-2 pointer-coarse:size-20",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type AvatarStatus = "online" | "offline" | "busy" | "away";

const statusClasses: Record<AvatarStatus, string> = {
  online: "bg-success",
  offline: "bg-muted-foreground",
  busy: "bg-destructive",
  away: "bg-warning",
};

const ARABIC_SCRIPT_RE = /[\u0600-\u06FF]/;

/**
 * Extracts compact 1-2 letter initials from a person or entity name.
 * Cleanly handles Persian/Arabic (with ZWNJ separation) and Latin characters.
 */
function getInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "";
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length === 1) {
    return Array.from(words[0])[0]?.toUpperCase() ?? "";
  }
  const first = Array.from(words[0])[0] ?? "";
  const last = Array.from(words[words.length - 1])[0] ?? "";
  const separator =
    ARABIC_SCRIPT_RE.test(first) || ARABIC_SCRIPT_RE.test(last) ? "\u200c" : "";
  return `${first}${separator}${last}`.toUpperCase();
}

type AvatarProps = AvatarPrimitive.Root.Props &
  VariantProps<typeof avatarVariants> & {
    /** Status indicator dot shown at the bottom-end corner. */
    status?: AvatarStatus;
    /** Accessible, localized description for the status indicator (e.g. "آنلاین"). */
    statusLabel?: string;
    /**
     * User or entity name. Automatically generates fallback initials
     * and populates an accessible label when children are omitted.
     */
    name?: string;
  };

function Avatar({
  className,
  variant = "default",
  size = "default",
  status,
  statusLabel,
  name,
  role,
  "aria-label": ariaLabel,
  children,
  ...props
}: AvatarProps) {
  const resolvedVariant = variant ?? "default";
  const resolvedSize = size ?? "default";
  const resolvedLabel =
    ariaLabel ??
    (statusLabel && name ? `${name} (${statusLabel})` : (name ?? statusLabel));

  const content =
    children ??
    (name ? (
      <AvatarFallback aria-hidden="true">
        {/* A 24px circle only fits one letter; two (with the Persian ZWNJ) are wider than it. */}
        {resolvedSize === "xs"
          ? Array.from(getInitials(name))[0]
          : getInitials(name)}
      </AvatarFallback>
    ) : null);

  return (
    <div
      data-slot="avatar-wrapper"
      className="relative inline-flex shrink-0 rounded-full"
    >
      <AvatarPrimitive.Root
        data-slot="avatar"
        data-variant={resolvedVariant}
        data-size={resolvedSize}
        role={role ?? (resolvedLabel ? "img" : undefined)}
        aria-label={resolvedLabel}
        className={cn(
          avatarVariants({ variant: resolvedVariant, size: resolvedSize }),
          className,
        )}
        {...props}
      >
        {content}
      </AvatarPrimitive.Root>
      {status ? (
        <span
          data-slot="avatar-status"
          data-status={status}
          aria-hidden="true"
          className={cn(
            "absolute end-0 bottom-0 rounded-full border-2 border-background ring-1 ring-glass-edge-light forced-colors:border-[Canvas] forced-colors:bg-[Highlight]",
            resolvedSize === "xs" && "size-2 border",
            resolvedSize === "sm" && "size-2",
            resolvedSize === "default" && "size-3",
            resolvedSize === "lg" && "size-3",
            resolvedSize === "xl" && "size-4",
            statusClasses[status],
          )}
        />
      ) : null}
    </div>
  );
}

type AvatarImageProps = AvatarPrimitive.Image.Props;

function AvatarImage({ className, ...props }: AvatarImageProps) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("aspect-square size-full object-cover", className)}
      {...props}
    />
  );
}

type AvatarFallbackProps = AvatarPrimitive.Fallback.Props;

function AvatarFallback({ className, ...props }: AvatarFallbackProps) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "flex size-full items-center justify-center rounded-full font-semibold text-foreground select-none",
        className,
      )}
      {...props}
    />
  );
}

type AvatarGroupProps = ComponentProps<"div">;

function AvatarGroup({ className, children, ...props }: AvatarGroupProps) {
  return (
    <div
      data-slot="avatar-group"
      className={cn(
        "flex items-center *:rounded-full *:ring-2 *:ring-background [&>*+*]:-ms-2",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarImage,
  avatarVariants,
  getInitials,
  type AvatarFallbackProps,
  type AvatarGroupProps,
  type AvatarImageProps,
  type AvatarProps,
  type AvatarStatus,
};
