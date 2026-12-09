import type { ComponentProps, ReactNode } from "react";

import { ToolbarButton } from "@perpix/ui/components/toolbar";
import { cn } from "@perpix/ui/lib/utils";

/** Mobile-first vertical icon-over-label rhythm shared by every item in the bottom dock. */
export const DOCK_ACTION_CLASS =
  "h-auto min-w-12 flex-col gap-0.5 px-1.5 py-1.5 text-caption leading-tight pointer-coarse:px-2 sm:min-w-13 sm:px-2.5";

interface DockActionProps extends Omit<
  ComponentProps<typeof ToolbarButton>,
  "children" | "size"
> {
  icon: ReactNode;
  label: string;
}

/** One action in the studio's bottom dock: icon above a concise visible label. */
export function DockAction({
  icon,
  label,
  className,
  ...props
}: DockActionProps) {
  return (
    <ToolbarButton
      size="default"
      className={cn(DOCK_ACTION_CLASS, className)}
      {...props}
    >
      {icon}
      <span className="whitespace-nowrap">{label}</span>
    </ToolbarButton>
  );
}
