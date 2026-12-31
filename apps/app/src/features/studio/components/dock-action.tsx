import type { ComponentProps, ReactNode } from "react";

import { ToolbarButton } from "@perpix/ui/components/toolbar";
import { cn } from "@perpix/ui/lib/utils";
import { StudioTooltip } from "./studio-tooltip";

/** Mobile-first vertical icon-over-label rhythm shared by every item in the bottom dock. */
export const DOCK_ACTION_CLASS =
  "h-auto min-h-12 min-w-12 rounded-control flex-col gap-1 px-1 py-1 text-footnote pointer-coarse:px-1 max-md:flex-1 sm:min-w-14 sm:px-3 [&_svg:not([class*='size-'])]:size-5 pointer-coarse:[&_svg:not([class*='size-'])]:size-5";

interface DockActionProps extends Omit<
  ComponentProps<typeof ToolbarButton>,
  "children" | "size"
> {
  icon: ReactNode;
  label: string;
  /** Desktop tooltip and screen-reader description explaining what the tool does (or why it is unavailable). */
  tooltip?: string;
}

/** One action in the studio's bottom dock: icon above a concise visible label, with accessible guidance. */
export function DockAction({
  icon,
  label,
  tooltip,
  className,
  ...props
}: DockActionProps) {
  const button = (
    <ToolbarButton
      size="default"
      aria-description={tooltip}
      className={cn(DOCK_ACTION_CLASS, className)}
      {...props}
    >
      {icon}
      <span className="whitespace-nowrap">{label}</span>
    </ToolbarButton>
  );

  if (!tooltip) return button;
  return <StudioTooltip content={tooltip}>{button}</StudioTooltip>;
}
