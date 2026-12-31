import { useEffect, useState } from "react";

import { claimResultNudge } from "../model/nudge-budget";
import type { StudioMedia } from "../model/templates";
import type { StudioPageState } from "./use-studio-page";

/** The studios with a request on its way. Kept here because the page is built anew when it gets its own address. */
const waiting = new Set<StudioMedia>();

/** Whether to mention the plans under a result: only one the user waited for here, and once a session. */
export function useResultNudge(page: StudioPageState): boolean {
  const { isBusy, isTaskLoading, media, successfulMessageClearKey } = page;
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (isTaskLoading) return;
    if (isBusy) {
      waiting.add(media);
      return;
    }
    if (!successfulMessageClearKey || !waiting.delete(media)) return;
    if (claimResultNudge()) setShown(true);
  }, [isBusy, isTaskLoading, media, successfulMessageClearKey]);

  return shown;
}
