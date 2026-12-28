import { useCallback } from "react";

import type { ContentGoal } from "../model/content-goal";
import { useContentGoal as useStoredContentGoal } from "../services/content-goal-pref";
import { keepPreferencesNow } from "../services/settings-sync";

/** Reads and updates the Studio content goal, saving locally and syncing immediately to the account. */
export function useContentGoal() {
  const { goal, chosen, setGoal: setLocal } = useStoredContentGoal();
  const setGoal = useCallback(
    (next: ContentGoal) => {
      setLocal(next);
      void keepPreferencesNow();
    },
    [setLocal],
  );
  return { goal, chosen, setGoal };
}
