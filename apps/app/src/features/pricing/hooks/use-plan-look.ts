import { useEffect } from "react";

import { applyPlanLook } from "@/shared/lib/plan-look";
import { usePaidPlans } from "./use-paid-plans";

/** Keeps the app's colours in step with the user's plan. While it is not known, the last look stays. */
export function usePlanLook() {
  const { look } = usePaidPlans();
  const kind = look?.kind;
  const tier = look?.tier;

  useEffect(() => {
    if (kind && tier) applyPlanLook({ kind, tier });
  }, [kind, tier]);
}
