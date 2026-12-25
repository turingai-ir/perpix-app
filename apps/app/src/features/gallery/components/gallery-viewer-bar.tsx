import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

/** Clear-glass bar (over media, so no blur) used for the viewer's header and footer. */
const viewerBarClass =
  "glass-clear relative z-3 flex min-w-0 flex-none items-center rounded-panel inset-shadow-highlight shadow-modal contrast-more:border-night-foreground/46";

/** Control styling for buttons and links that sit on the viewer's dark bars. */
export const viewerControlClass =
  "min-h-touch border-night-foreground/11 bg-night-foreground/5 text-night-foreground active:not-disabled:scale-[0.97] disabled:bg-transparent disabled:text-night-foreground/30";

export function GalleryViewerBar({
  as: Tag,
  className,
  children,
}: {
  as: "header" | "footer";
  className?: string;
  children: ReactNode;
}) {
  return <Tag className={cn(viewerBarClass, className)}>{children}</Tag>;
}
