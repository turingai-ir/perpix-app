import { createContext, useContext, useMemo } from "react";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { cva, type VariantProps } from "class-variance-authority";
import { Toggle, type ToggleProps } from "@perpix/ui/components/toggle";
import { cn } from "@perpix/ui/lib/utils";

type ToggleGroupContextValue = Pick<ToggleProps, "variant" | "size" | "shape">;

const ToggleGroupContext = createContext<ToggleGroupContextValue>({});

const toggleGroupVariants = cva("inline-flex items-center", {
  variants: {
    variant: {
      default: "rounded-full border border-border/60 bg-foreground/8 p-1",
      glass: "rounded-card glass p-1",
      plain: "gap-1 bg-transparent p-0",
    },
    orientation: {
      horizontal: "flex-row",
      vertical: "flex-col items-stretch",
    },
  },
  defaultVariants: {
    variant: "default",
    orientation: "horizontal",
  },
});

type ToggleGroupProps = ToggleGroupPrimitive.Props &
  VariantProps<typeof toggleGroupVariants> &
  Pick<ToggleProps, "size" | "shape">;

/**
 * Grouped toggle controls built on Base UI `ToggleGroup` with shared roving focus,
 * single/multiple selection, and inherited variant/size styling.
 */
function ToggleGroup({
  className,
  variant = "default",
  size = "default",
  shape,
  orientation = "horizontal",
  children,
  ...props
}: ToggleGroupProps) {
  const resolvedVariant = variant ?? "default";
  const resolvedOrientation = orientation ?? "horizontal";

  const contextValue = useMemo<ToggleGroupContextValue>(
    () => ({
      variant: resolvedVariant === "default" ? "segment" : resolvedVariant,
      size,
      shape: shape ?? (resolvedVariant === "default" ? "pill" : "rounded"),
    }),
    [resolvedVariant, size, shape],
  );

  return (
    <ToggleGroupContext.Provider value={contextValue}>
      <ToggleGroupPrimitive
        data-slot="toggle-group"
        // Glass items inside a glass group would blur twice (R3).
        data-glass={resolvedVariant === "glass" ? "" : undefined}
        data-variant={resolvedVariant}
        orientation={resolvedOrientation}
        className={cn(
          toggleGroupVariants({
            variant: resolvedVariant,
            orientation: resolvedOrientation,
          }),
          className,
        )}
        {...props}
      >
        {children}
      </ToggleGroupPrimitive>
    </ToggleGroupContext.Provider>
  );
}

type ToggleGroupItemProps = ToggleProps;

function ToggleGroupItem({
  variant,
  size,
  shape,
  className,
  ...props
}: ToggleGroupItemProps) {
  const ctx = useContext(ToggleGroupContext);

  return (
    <Toggle
      data-slot="toggle-group-item"
      variant={variant ?? ctx.variant ?? "default"}
      size={size ?? ctx.size ?? "default"}
      shape={shape ?? ctx.shape ?? "rounded"}
      className={className}
      {...props}
    />
  );
}

export { ToggleGroup, ToggleGroupItem, toggleGroupVariants };
export type { ToggleGroupItemProps, ToggleGroupProps };
