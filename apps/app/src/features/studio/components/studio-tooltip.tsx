import type { ReactElement } from "react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@perpix/ui/components/tooltip";

interface StudioTooltipProps {
  /** Concise desktop tooltip explaining what the control does (hidden on touch devices). */
  content: string;
  side?: "top" | "bottom" | "left" | "right";
  /** Trigger element; must forward props/ref (e.g. `@perpix/ui` Button or span wrapper for disabled buttons). */
  children: ReactElement;
}

/** Shared Studio tooltip helper for consistent hover/focus explanations across all bars. */
export function StudioTooltip({
  content,
  side = "top",
  children,
}: StudioTooltipProps) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side={side}>{content}</TooltipContent>
    </Tooltip>
  );
}
