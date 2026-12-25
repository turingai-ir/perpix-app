import { useEffect } from "react";

import {
  PAID_EXPORT,
  exportLimits,
  useActiveSubscription,
  useSubscriptionPlans,
  type ExportLimits,
} from "@/features/pricing";
import type { SchemaSubscriptionPlanResponse } from "@/shared/api";
import { isStoreBuild } from "@/shared/lib/app-store";

const KEY = "studio:export-plan";

interface Known {
  free: boolean;
  limits: ExportLimits;
}

const remembered = (): Known | null => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null") as Known | null;
  } catch {
    return null;
  }
};

/**
 * What the user's studio plan allows of videos. Offline it is what was last heard; never heard, nothing is held
 * back, as work is never to be lost to a missing connection.
 */
export function useExportLimits(open: boolean) {
  const plan = useActiveSubscription(true, "caption").data?.plan;
  const known: Known | null = plan
    ? { free: plan.is_default, limits: exportLimits(plan) }
    : remembered();
  const free = known?.free ?? false;
  const offers = free && !isStoreBuild();
  const plans = useSubscriptionPlans(open && offers, "caption").data;

  const stored = known && JSON.stringify(known);
  useEffect(() => {
    if (!plan || !stored) return;
    try {
      localStorage.setItem(KEY, stored);
    } catch {
      // Asked again at the next visit.
    }
  }, [plan, stored]);

  const items: unknown = plans?.items;
  const paid = (
    Array.isArray(items) ? (items as SchemaSubscriptionPlanResponse[]) : []
  ).find((item) => !item.is_default);
  return {
    limits: known?.limits ?? null,
    free,
    /** What paying would give, to set beside the free limits; null where no plan may be offered. */
    paid: offers ? (paid ? exportLimits(paid) : PAID_EXPORT) : null,
  };
}
