import { useCallback, useEffect } from "react";

import { setAnalyticsTag, trackEvent } from "@/shared/lib/analytics";
import type { ContentGoal } from "../model/content-goal";
import { useContentGoal as useStoredContentGoal } from "../services/content-goal-pref";
import { keepPreferencesNow } from "../services/settings-sync";

/** Reads and updates the Studio content goal, saving locally and syncing immediately to the account. */
export function useContentGoal() {
  const { goal, chosen, setGoal: setLocal } = useStoredContentGoal();

  useEffect(() => {
    setAnalyticsTag("studio_content_goal", chosen ?? "unset");
  }, [chosen]);

  const setGoal = useCallback(
    (next: ContentGoal) => {
      setLocal(next);
      setAnalyticsTag("studio_content_goal", next);
      trackEvent(`studio_content_goal_set:${next}`);
      void keepPreferencesNow();
    },
    [setLocal],
  );
  return { goal, chosen, setGoal };
}
