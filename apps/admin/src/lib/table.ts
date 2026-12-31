import { cn } from "@perpix/ui/lib/utils";

/**
 * Pins a `DataTable` column to the inline end from `sm` up, so row actions stay on screen on wide
 * tables; phones scroll, a pinned column would cover them.
 */
export function pinnedEndColumn(className?: string) {
  const pinned = cn("sm:sticky sm:end-0 sm:z-10 sm:bg-card", className);
  return { className: pinned, headerClassName: pinned };
}
