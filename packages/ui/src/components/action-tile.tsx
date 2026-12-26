import type { ReactNode } from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { withIconAnimation } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";

/** The look of a tile, also for a link that has to stay a link. */
const actionTileClassName =
  "flex min-h-16 min-w-0 pressable cursor-pointer flex-col items-center justify-center gap-2 rounded-card border border-glass-edge-light bg-foreground/8 px-1 py-2 text-center text-footnote font-medium text-foreground inset-shadow-highlight focus-ring select-none active:bg-muted data-pressed:bg-primary/14 data-pressed:text-primary forced-colors:border-[ButtonText] data-disabled:pointer-events-none data-disabled:opacity-45 hover-capable:hover:bg-muted [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0";

type ActionTileProps = ButtonPrimitive.Props & {
  icon: ReactNode;
  /** For a mode that stays on until it is tapped again. Leave out for a plain action. */
  pressed?: boolean;
};

/**
 * One action in a grid of a few: its icon over a short name. All tiles weigh the same; a mode that is on gets a soft
 * tint, never the fill of a primary button. A setting that is on or off belongs in a `ListSwitch` instead.
 */
function ActionTile({
  icon,
  pressed,
  disabled,
  className,
  children,
  onMouseEnter,
  onMouseLeave,
  onPointerDown,
  onPointerCancel,
  ...props
}: ActionTileProps) {
  return (
    <ButtonPrimitive
      data-slot="action-tile"
      data-pressed={pressed ? "" : undefined}
      aria-pressed={pressed}
      disabled={disabled}
      {...withIconAnimation(
        { onMouseEnter, onMouseLeave, onPointerDown, onPointerCancel },
        Boolean(disabled),
      )}
      className={cn(actionTileClassName, className)}
      {...props}
    >
      {icon}
      <span data-slot="action-tile-label" className="max-w-full">
        {children}
      </span>
    </ButtonPrimitive>
  );
}

export { ActionTile, actionTileClassName, type ActionTileProps };
