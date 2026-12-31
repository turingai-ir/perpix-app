import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";

type SectionHeaderProps = {
  eyebrow: string;
  title: string;
  titleId: string;
  tone?: "pink" | "blue";
  action?: ReactNode;
};

/** Eyebrow + title (+ optional link) at the top of every dashboard section. */
export function DashboardSectionHeader({
  eyebrow,
  title,
  titleId,
  tone = "pink",
  action,
}: SectionHeaderProps) {
  return (
    <div className="mb-4 flex min-w-0 items-end justify-between gap-4">
      <div>
        <p
          className={cn(
            "text-footnote font-semibold text-(--hue-ink)",
            tone === "pink" ? "hue-magenta" : "hue-cyan",
          )}
        >
          {eyebrow}
        </p>
        <h2
          id={titleId}
          className="mt-1 text-title-3 font-semibold text-foreground"
        >
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}
