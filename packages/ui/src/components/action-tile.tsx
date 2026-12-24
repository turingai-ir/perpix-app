import type { ReactNode } from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { withIconAnimation } from "@perpix/ui/lib/icon-animation";
import { cn } from "@perpix/ui/lib/utils";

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
      className={cn(
        "flex min-h-20 min-w-0 pressable cursor-pointer flex-col items-center justify-center gap-2 rounded-card bg-foreground/6 px-1 py-3 text-center text-footnote font-medium text-foreground focus-ring select-none active:bg-muted data-pressed:bg-primary/14 data-pressed:text-primary forced-colors:border forced-colors:border-[ButtonText] data-disabled:pointer-events-none data-disabled:opacity-45 hover-capable:hover:bg-muted [&_svg]:pointer-events-none [&_svg]:size-6 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      {icon}
      <span data-slot="action-tile-label" className="max-w-full">
        {children}
      </span>
    </ButtonPrimitive>
  );
}

export { ActionTile, type ActionTileProps };
