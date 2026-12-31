import type { SchemaSubscriptionKind } from "@/shared/api";

/** A plan name from the API, such as CREATOR or caption-LOW_USAGE; anything else is not a plan the landing could send. */
const PLAN_NAME = /^[A-Za-z0-9_-]{1,64}$/;

export type CheckoutIntent = {
  plan: string;
  kind: SchemaSubscriptionKind;
};

/**
 * The plan a visitor chose on the landing page: /checkout?plan=CREATOR&kind=core.
 * It travels through sign-up inside `returnTo`, so it is untrusted input: null unless both values are well formed.
 */
export function parseCheckoutIntent(search: string): CheckoutIntent | null {
  const params = new URLSearchParams(search);
  const plan = params.get("plan");
  const kind = params.get("kind") ?? "core";
  if (!plan || !PLAN_NAME.test(plan)) return null;
  if (kind !== "core" && kind !== "caption") return null;
  return { plan, kind };
}
