import { useMemo } from "react";
import { produce } from "immer";

import { applyReady, type ReadyPlan } from "../../model/brand-apply";
import type { DesignDocument } from "../../model/document";

/** The design as it will be, to be drawn at a moment when what was added has finished coming in. */
export function useReadyPreview(
  document: DesignDocument,
  plan: ReadyPlan,
  at: number,
) {
  const shown = JSON.stringify(plan);
  const preview = useMemo(
    () => produce(document, applyReady(JSON.parse(shown) as ReadyPlan)),
    [document, shown],
  );
  const time = Math.max(0, Math.min(Math.max(at, 1), document.duration - 0.1));
  return { preview, time };
}
