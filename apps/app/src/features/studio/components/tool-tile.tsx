import type { ReactNode } from "react";

import { Button } from "@perpix/ui/components/button";
import { cn } from "@perpix/ui/lib/utils";

interface ToolProps {
  icon: ReactNode;
  label: string;
  /** Shown as turned on. */
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
}

/** A tool in a panel's grid: its icon over its name. */
export function ToolTile({
  icon,
  label,
  active,
  disabled,
  onClick,
}: ToolProps) {
  return (
    <Button
      variant={active ? "tinted" : "subtle"}
      disabled={disabled}
      onClick={onClick}
      className="h-auto flex-col gap-2 rounded-card px-2 py-3 text-center pointer-coarse:h-auto pointer-coarse:px-2"
    >
      <span
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full",
          active ? "bg-primary/20 text-primary" : "bg-foreground/8",
        )}
      >
        {icon}
      </span>
      <span className="text-footnote font-medium whitespace-normal">
        {label}
      </span>
    </Button>
  );
}

/** A quieter tool on a line of its own, for what is used less. */
export function ToolRow({
  icon,
  label,
  active,
  disabled,
  destructive,
  onClick,
}: ToolProps & { destructive?: boolean }) {
  return (
    <Button
      variant={active ? "tinted" : "plain"}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "w-full justify-start gap-3 px-2",
        destructive && "text-destructive",
        // Turned on, the row keeps the colour that reads on its own tint.
        !destructive && !active && "text-foreground",
      )}
    >
      {icon}
      {label}
    </Button>
  );
}
