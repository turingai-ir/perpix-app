import type { ComponentProps } from "react";
import { Separator as SeparatorPrimitive } from "@base-ui/react/separator";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@perpix/ui/lib/utils";

const buttonGroupVariants = cva(
  "inline-flex w-fit shrink-0 items-stretch [&>*:focus-visible]:relative [&>*:focus-visible]:z-10",
  {
    variants: {
      orientation: {
        horizontal: "flex-row",
        vertical: "flex-col",
      },
      attached: {
        true: "overflow-hidden [&>*:not([data-slot=button-group-separator])]:rounded-none! [&>*:not([data-slot=button-group-separator])]:border-0! [&>*:not([data-slot=button-group-separator])]:focus-visible:-outline-offset-2! [&>*:not([data-slot=button-group-separator],[aria-pressed=true])]:shadow-none!",
        false: "gap-2",
      },
      shape: {
        rounded: "",
        pill: "",
      },
      variant: {
        none: "",
        glass: "",
        tinted: "",
        outline: "",
      },
    },
    compoundVariants: [
      {
        attached: true,
        shape: "rounded",
        className: "rounded-control",
      },
      {
        attached: true,
        shape: "pill",
        className: "rounded-full",
      },
      {
        attached: true,
        orientation: "horizontal",
        className:
          "[&>*:first-child:first-child]:rounded-s-[inherit]! [&>*:last-child:last-child]:rounded-e-[inherit]!",
      },
      {
        attached: true,
        orientation: "vertical",
        className:
          "[&>*:first-child:first-child]:rounded-t-[inherit]! [&>*:last-child:last-child]:rounded-b-[inherit]!",
      },
      {
        attached: true,
        variant: "glass",
        className: "border border-glass-edge-light shadow-raised",
      },
      {
        attached: true,
        variant: "tinted",
        className: "border border-white/22 shadow-raised",
      },
      {
        attached: true,
        variant: "outline",
        className: "border border-border/70 shadow-raised",
      },
    ],
    defaultVariants: {
      orientation: "horizontal",
      attached: true,
      shape: "pill",
      variant: "glass",
    },
  },
);

type ButtonGroupProps = ComponentProps<"div"> &
  VariantProps<typeof buttonGroupVariants>;

/**
 * Groups related Button controls into a unified Liquid Glass bar or spaced group.
 * In attached mode, the group owns the outer border, shadow, and radius while
 * children keep their own single-layer surface without double seams or portal corner glitches.
 * These are actions that belong together; for one choice of a few use `ToggleGroup`.
 */
function ButtonGroup({
  className,
  orientation = "horizontal",
  attached = true,
  shape = "pill",
  variant = "glass",
  ...props
}: ButtonGroupProps) {
  const resolvedOrientation = orientation ?? "horizontal";
  const resolvedAttached = attached ?? true;
  const resolvedShape = shape ?? "pill";
  const resolvedVariant = resolvedAttached ? (variant ?? "glass") : "none";

  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={resolvedOrientation}
      data-attached={resolvedAttached ? "" : undefined}
      data-variant={resolvedVariant}
      className={cn(
        buttonGroupVariants({
          orientation: resolvedOrientation,
          attached: resolvedAttached,
          shape: resolvedShape,
          variant: resolvedVariant,
        }),
        className,
      )}
      {...props}
    />
  );
}

type ButtonGroupSeparatorProps = SeparatorPrimitive.Props;

function ButtonGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: ButtonGroupSeparatorProps) {
  return (
    <SeparatorPrimitive
      data-slot="button-group-separator"
      orientation={orientation}
      className={cn(
        "relative z-10 m-0! shrink-0 self-stretch bg-border/60 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px [[data-variant=tinted]_&]:bg-white/25",
        className,
      )}
      {...props}
    />
  );
}

type ButtonGroupTextProps = ComponentProps<"div">;

function ButtonGroupText({ className, ...props }: ButtonGroupTextProps) {
  return (
    <div
      data-slot="button-group-text"
      className={cn(
        "inline-flex min-h-10 items-center justify-center gap-1 rounded-control glass-subtle px-3 text-footnote font-medium text-foreground/85 tabular-nums select-none pointer-coarse:min-h-touch",
        className,
      )}
      {...props}
    />
  );
}

export {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
};
export type {
  ButtonGroupProps,
  ButtonGroupSeparatorProps,
  ButtonGroupTextProps,
};
