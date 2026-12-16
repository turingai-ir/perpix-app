import { useMemo } from "react";

import { useActiveSubscription, useSubscriptionPlans } from "./pricing-queries";
import type {
  SchemaSubscriptionKind,
  SchemaSubscriptionPlanResponse,
  SchemaUserSubscriptionResponse,
} from "@/shared/api";
import { resolvePlanTiers, type PlanTiers } from "../model/plan-tiers";

interface PlanTiersState {
  tiers: PlanTiers | null;
  isLoading: boolean;
  isError: boolean;
}

export const usePlanTiers = (
  enabled = true,
  kind: SchemaSubscriptionKind = "core",
): PlanTiersState => {
  const plansState = useSubscriptionPlans(enabled, kind);
  const activeState = useActiveSubscription(enabled, kind);

  // Query data is typed as a deep mapped type; narrow it to the schema types.
  const items = plansState.data?.items as
    | readonly SchemaSubscriptionPlanResponse[]
    | undefined;
  const subscription = activeState.data as
    | SchemaUserSubscriptionResponse
    | undefined;
  const isReady = plansState.isSuccess && activeState.isSuccess;

  const tiers = useMemo(
    () =>
      isReady
        ? resolvePlanTiers(items ?? [], subscription, Date.now(), kind)
        : null,
    [isReady, items, subscription, kind],
  );

  return {
    tiers,
    isLoading: enabled && (plansState.isLoading || activeState.isLoading),
    isError: plansState.isError || activeState.isError,
  };
};
