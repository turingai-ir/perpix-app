import { Separator as SeparatorPrimitive } from "@base-ui/react/separator";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@perpix/ui/lib/utils";

const dividerVariants = cva("shrink-0", {
  variants: {
    orientation: {
      horizontal: "h-px w-full",
      vertical: "h-auto w-px self-stretch",
    },
    variant: {
      default: "bg-border forced-colors:bg-[CanvasText]",
      subtle: "bg-foreground/10 forced-colors:bg-[CanvasText]",
      strong: "bg-foreground/20 forced-colors:bg-[CanvasText]",
      dashed:
        "border-dashed border-border bg-transparent forced-colors:border-[CanvasText]",
    },
    inset: {
      none: "",
      sm: "",
      md: "",
    },
  },
  compoundVariants: [
    {
      orientation: "horizontal",
      variant: "dashed",
      className: "h-0 border-t",
    },
    {
      orientation: "vertical",
      variant: "dashed",
      className: "w-0 border-s",
    },
    {
      orientation: "horizontal",
      inset: "sm",
      className: "mx-3 w-auto",
    },
    {
      orientation: "horizontal",
      inset: "md",
      className: "mx-6 w-auto",
    },
    {
      orientation: "vertical",
      inset: "sm",
      className: "my-2",
    },
    {
      orientation: "vertical",
      inset: "md",
      className: "my-3",
    },
  ],
  defaultVariants: {
    orientation: "horizontal",
    variant: "default",
    inset: "none",
  },
});

type DividerTextAlign = "center" | "start" | "end";

type DividerProps = SeparatorPrimitive.Props &
  VariantProps<typeof dividerVariants> & {
    /** Alignment of optional inline label when `children` is provided */
    textAlign?: DividerTextAlign;
    /** Marks the divider as purely visual (`aria-hidden="true"`) */
    decorative?: boolean;
  };

/**
 * Horizontal or vertical visual separator built on Base UI `Separator`,
 * supporting semantic surface variants, logical insets, and optional inline labels.
 */
function Divider({
  className,
  orientation = "horizontal",
  variant = "default",
  inset = "none",
  textAlign = "center",
  decorative = false,
  children,
  ...props
}: DividerProps) {
  const resolvedOrientation = orientation ?? "horizontal";
  const resolvedVariant = variant ?? "default";

  if (children && resolvedOrientation === "horizontal") {
    const showStartLine = textAlign !== "start";
    const showEndLine = textAlign !== "end";

    return (
      <div
        data-slot="divider"
        data-variant={resolvedVariant}
        data-orientation={resolvedOrientation}
        role={decorative ? "none" : "separator"}
        aria-orientation={decorative ? undefined : resolvedOrientation}
        aria-hidden={decorative ? "true" : undefined}
        className={cn(
          "flex w-full items-center gap-3",
          inset === "sm" && "px-3",
          inset === "md" && "px-6",
          className,
        )}
      >
        {showStartLine ? (
          <SeparatorPrimitive
            aria-hidden="true"
            orientation="horizontal"
            className={cn(
              dividerVariants({
                orientation: "horizontal",
                variant: resolvedVariant,
                inset: "none",
              }),
              "min-w-0 flex-1",
            )}
          />
        ) : null}
        <span
          data-slot="divider-label"
          className="shrink-0 text-footnote font-medium text-muted-foreground"
        >
          {children}
        </span>
        {showEndLine ? (
          <SeparatorPrimitive
            aria-hidden="true"
            orientation="horizontal"
            className={cn(
              dividerVariants({
                orientation: "horizontal",
                variant: resolvedVariant,
                inset: "none",
              }),
              "min-w-0 flex-1",
            )}
          />
        ) : null}
      </div>
    );
  }

  return (
    <SeparatorPrimitive
      data-slot="divider"
      data-variant={resolvedVariant}
      data-orientation={resolvedOrientation}
      orientation={resolvedOrientation}
      role={decorative ? "none" : undefined}
      aria-hidden={decorative ? "true" : undefined}
      className={cn(
        dividerVariants({
          orientation: resolvedOrientation,
          variant: resolvedVariant,
          inset,
        }),
        className,
      )}
      {...props}
    />
  );
}

export { Divider, dividerVariants };
export type { DividerProps, DividerTextAlign };
