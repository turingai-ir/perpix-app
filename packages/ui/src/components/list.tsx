import { useId, type ComponentProps, type ReactNode } from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { ChevronRightIcon } from "@animateicons/react/lucide";
import { Switch, type SwitchProps } from "@perpix/ui/components/switch";
import { withIconAnimation } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";

const listVariants = cva(
  "flex flex-col divide-y divide-border/60 overflow-hidden rounded-card forced-colors:border forced-colors:border-[CanvasText]",
  {
    variants: {
      variant: {
        flat: "glass-flat",
        /** On a sheet or dialog, next to `ActionTile`s: the same quiet fill. */
        subtle: "bg-foreground/6",
      },
    },
    defaultVariants: { variant: "flat" },
  },
);

type ListProps = ComponentProps<"div"> & VariantProps<typeof listVariants>;

/** Rows that belong together on one surface, parted by hairlines. */
function List({ className, variant, ...props }: ListProps) {
  return (
    <div
      data-slot="list"
      data-variant={variant ?? "flat"}
      className={cn(listVariants({ variant }), className)}
      {...props}
    />
  );
}

const ROW =
  "flex min-h-touch-lg w-full cursor-pointer items-center gap-3 px-inset py-3 text-start text-subhead font-medium select-none [&_svg]:pointer-events-none [&_svg]:shrink-0";

type ListRowProps = {
  icon?: ReactNode;
  /** A line of help under the name. */
  description?: ReactNode;
};

function ListRowBody({
  icon,
  description,
  titleId,
  descriptionId,
  children,
}: ListRowProps & {
  titleId?: string;
  descriptionId?: string;
  children?: ReactNode;
}) {
  return (
    <>
      {icon ? (
        <span data-slot="list-icon" className="shrink-0 [&_svg]:size-5">
          {icon}
        </span>
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col">
        <span id={titleId} data-slot="list-title">
          {children}
        </span>
        {description ? (
          <span
            id={descriptionId}
            data-slot="list-description"
            className="text-footnote font-normal text-muted-foreground"
          >
            {description}
          </span>
        ) : null}
      </span>
    </>
  );
}

type ListButtonProps = ButtonPrimitive.Props &
  ListRowProps & {
    /** Shows a chevron: the row leads to more, rather than doing something at once. */
    navigates?: boolean;
    destructive?: boolean;
  };

/** A row that does something when tapped. */
function ListButton({
  icon,
  description,
  navigates = false,
  destructive = false,
  disabled,
  className,
  children,
  onMouseEnter,
  onMouseLeave,
  onPointerDown,
  onPointerCancel,
  ...props
}: ListButtonProps) {
  return (
    <ButtonPrimitive
      data-slot="list-button"
      data-destructive={destructive ? "" : undefined}
      disabled={disabled}
      {...withIconAnimation(
        { onMouseEnter, onMouseLeave, onPointerDown, onPointerCancel },
        Boolean(disabled),
      )}
      className={cn(
        ROW,
        "focus-ring -outline-offset-2 active:bg-foreground/10 data-destructive:text-destructive data-disabled:pointer-events-none data-disabled:opacity-45 hover-capable:hover:bg-foreground/5",
        className,
      )}
      {...props}
    >
      <ListRowBody icon={icon} description={description}>
        {children}
      </ListRowBody>
      {navigates ? (
        <ChevronRightIcon
          aria-hidden
          className="text-muted-foreground rtl:rotate-180 [&_svg]:size-4"
        />
      ) : null}
    </ButtonPrimitive>
  );
}

type ListSwitchProps = Omit<SwitchProps, "children"> &
  ListRowProps & { children: ReactNode };

/** A setting that is on or off. The name says what it is, not what a tap would do; the whole row can be tapped. */
function ListSwitch({
  icon,
  description,
  className,
  children,
  id: idProp,
  ...props
}: ListSwitchProps) {
  const ownId = useId();
  const id = idProp ?? ownId;
  return (
    <label data-slot="list-switch" htmlFor={id} className={cn(ROW, className)}>
      <ListRowBody
        icon={icon}
        description={description}
        titleId={`${id}-title`}
        descriptionId={`${id}-description`}
      >
        {children}
      </ListRowBody>
      <Switch
        id={id}
        aria-labelledby={`${id}-title`}
        aria-describedby={description ? `${id}-description` : undefined}
        {...props}
      />
    </label>
  );
}

export { List, ListButton, ListSwitch, listVariants };
export type { ListButtonProps, ListProps, ListSwitchProps };
