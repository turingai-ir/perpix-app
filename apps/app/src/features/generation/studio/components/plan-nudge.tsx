import { useState } from "react";

import { SubscriptionNudge } from "@/features/pricing";
import { useAppTranslate } from "@/shared/hooks";
import { trackEvent } from "@/shared/lib/analytics";
import { useLockedModelCount } from "../../hooks/use-locked-model-count";
import { isNudgeResting, restNudge } from "../model/nudge-budget";
import type { StudioMedia } from "../model/templates";

/** One quiet line about the plans. It says what a plan does and does not pay for, and stays away for a week once closed. */
export function PlanNudge({
  media,
  moment,
}: {
  media: StudioMedia;
  moment: "start" | "result";
}) {
  const { t } = useAppTranslate();
  const [closed, setClosed] = useState(isNudgeResting);
  const lockedCount = useLockedModelCount([media]);
  if (closed || !lockedCount) return null;
  const count = lockedCount.toLocaleString("fa-IR");
  const pitch =
    moment === "result"
      ? t("common.nudgeAfterSuccess", { count })
      : t("common.nudgeGeneration", { count });

  return (
    <SubscriptionNudge
      kind="core"
      message={`${pitch} ${t("pages.generation.studio.nudgeTerms")}`}
      onView={() => trackEvent("generation_nudge_view")}
      onOpen={() => trackEvent("generation_nudge_click")}
      onDismiss={() => {
        restNudge();
        setClosed(true);
      }}
    />
  );
}
