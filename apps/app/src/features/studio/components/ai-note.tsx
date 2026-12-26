import type { ReactNode } from "react";
import { SparklesIcon } from "@animateicons/react/lucide";

import { Typography } from "@perpix/ui/components/typography";
import { useAppTranslate } from "@/shared/hooks";

/** Says, the same way everywhere, that a thing is done by PerPix's AI, and what it does for the user. */
export function AiNote({ children }: { children: ReactNode }) {
  const { t } = useAppTranslate();
  return (
    <div
      data-slot="ai-note"
      className="flex items-center gap-3 rounded-card glass-flat p-3"
    >
      <span
        aria-hidden
        className="grid size-10 shrink-0 place-items-center rounded-full bg-(image:--brand-gradient) text-night-foreground inset-shadow-highlight [&_svg]:size-5"
      >
        <SparklesIcon />
      </span>
      <div className="flex min-w-0 flex-col">
        <Typography render={<span />} variant="subhead" weight="semibold">
          {t("features.studio.ai.name")}
        </Typography>
        <Typography render={<span />} variant="footnote" tone="muted">
          {children}
        </Typography>
      </div>
    </div>
  );
}
