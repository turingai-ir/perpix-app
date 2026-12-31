import type { SchemaSubscriptionKind } from "@/shared/api";

const PLAN_PURCHASE_KEY = "perpix:plan-purchase";

interface PlanPurchase {
  executionUuid: string;
  kind: SchemaSubscriptionKind;
}

/**
 * The bank sends every payment back to one page, and the payment itself does not say what was bought. So the
 * purchase is noted on the way out, and the page welcomes to a plan only the payment that was for one.
 */
export function rememberPlanPurchase(purchase: PlanPurchase) {
  try {
    localStorage.setItem(PLAN_PURCHASE_KEY, JSON.stringify(purchase));
  } catch {
    // The page then only confirms the payment.
  }
}

/** The kind of plan this payment was for, or null when it was not for one (a wallet charge). */
export function readPlanPurchase(
  executionUuid: string | undefined,
): SchemaSubscriptionKind | null {
  try {
    const saved: Partial<PlanPurchase> | null = JSON.parse(
      localStorage.getItem(PLAN_PURCHASE_KEY) ?? "null",
    );
    if (!executionUuid || saved?.executionUuid !== executionUuid) return null;
    return saved.kind === "core" || saved.kind === "caption"
      ? saved.kind
      : null;
  } catch {
    return null;
  }
}

/** Paying again makes a new payment for the same plan. */
export function movePlanPurchase(from: string | undefined, to: string) {
  const kind = readPlanPurchase(from);
  if (kind) rememberPlanPurchase({ executionUuid: to, kind });
}

export function forgetPlanPurchase() {
  try {
    localStorage.removeItem(PLAN_PURCHASE_KEY);
  } catch {
    // Nothing was kept.
  }
}
