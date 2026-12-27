import type { ReactNode } from "react";
import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cva, type VariantProps } from "class-variance-authority";
import { CheckIcon, LockKeyholeIcon } from "@animateicons/react/lucide";
import { triggerHaptic } from "@perpix/ui/lib/haptic";
import { withIconAnimation } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";

const choiceTileGroupVariants = cva("grid w-full gap-group", {
  variants: {
    columns: {
      1: "grid-cols-1",
      2: "grid-cols-2",
      3: "grid-cols-3",
      4: "grid-cols-2 sm:grid-cols-4",
    },
  },
  defaultVariants: { columns: 2 },
});

type ChoiceTileGroupProps<Value> = RadioGroupPrimitive.Props<Value> &
  VariantProps<typeof choiceTileGroupVariants>;

/** One choice out of a few, shown as tiles. Name it with `aria-label` or `aria-labelledby`. */
function ChoiceTileGroup<Value>({
  className,
  columns = 2,
  onValueChange,
  ...props
}: ChoiceTileGroupProps<Value>) {
  return (
    <RadioGroupPrimitive
      data-slot="choice-tile-group"
      onValueChange={(value, details) => {
        triggerHaptic("selection");
        onValueChange?.(value, details);
      }}
      className={cn(choiceTileGroupVariants({ columns }), className)}
      {...props}
    />
  );
}

const choiceTileVariants = cva(
  "group/choice relative flex min-h-touch min-w-0 pressable cursor-pointer rounded-control border border-border glass-flat p-inset-sm text-foreground focus-ring outline-none select-none data-checked:selected-state data-disabled:cursor-not-allowed data-disabled:opacity-55 forced-colors:border-[ButtonText] hover-capable:hover:bg-muted/50",
  {
    variants: {
      layout: {
        tile: "flex-col items-center justify-center gap-group text-center",
        row: "flex-row items-center gap-3 pe-10 text-start",
      },
    },
    defaultVariants: { layout: "tile" },
  },
);

type ChoiceTileProps<Value> = Omit<RadioPrimitive.Root.Props<Value>, "children"> &
  VariantProps<typeof choiceTileVariants> & {
    /** A picture, shape or icon that shows the choice. */
    media?: ReactNode;
    label: ReactNode;
    description?: ReactNode;
    /** Short extra facts under the description, such as a price. */
    meta?: ReactNode;
    /** Says why the choice needs an upgrade. The tile stays selectable. */
    lockedLabel?: ReactNode;
  };

function ChoiceTile<Value>({
  className,
  layout = "tile",
  media,
  label,
  description,
  meta,
  lockedLabel,
  disabled,
  ...props
}: ChoiceTileProps<Value>) {
  const resolvedLayout = layout ?? "tile";
  return (
    <RadioPrimitive.Root
      data-slot="choice-tile"
      data-layout={resolvedLayout}
      data-locked={lockedLabel ? "" : undefined}
      disabled={disabled}
      {...withIconAnimation({}, Boolean(disabled))}
      className={cn(choiceTileVariants({ layout: resolvedLayout }), className)}
      {...props}
    >
      {media ? (
        <span
          data-slot="choice-tile-media"
          aria-hidden="true"
          className="grid shrink-0 place-items-center [&_svg]:size-5"
        >
          {media}
        </span>
      ) : null}
      <span
        data-slot="choice-tile-content"
        className="flex max-w-full min-w-0 flex-col gap-1"
      >
        <span
          data-slot="choice-tile-label"
          className="text-subhead font-semibold wrap-anywhere"
        >
          {label}
        </span>
        {description ? (
          <span
            data-slot="choice-tile-description"
            className="text-footnote text-muted-foreground"
          >
            {description}
          </span>
        ) : null}
        {meta ? (
          <span
            data-slot="choice-tile-meta"
            className="text-caption text-muted-foreground tabular-nums"
          >
            {meta}
          </span>
        ) : null}
        {lockedLabel ? (
          <span
            data-slot="choice-tile-lock"
            className="flex items-center gap-1 text-caption font-medium text-warning"
          >
            <LockKeyholeIcon aria-hidden="true" className="size-4 shrink-0" />
            {lockedLabel}
          </span>
        ) : null}
      </span>
      <RadioPrimitive.Indicator
        data-slot="choice-tile-indicator"
        className="absolute end-2 top-2 text-primary"
      >
        <CheckIcon aria-hidden="true" className="size-4" />
      </RadioPrimitive.Indicator>
    </RadioPrimitive.Root>
  );
}

export {
  ChoiceTile,
  ChoiceTileGroup,
  // oxlint-disable-next-line react/only-export-components
  choiceTileVariants,
  type ChoiceTileGroupProps,
  type ChoiceTileProps,
};
