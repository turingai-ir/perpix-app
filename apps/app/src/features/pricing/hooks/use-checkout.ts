import { useEffect, useMemo } from "react";
import { useLocation } from "react-router";

import type {
  SchemaSubscriptionPlanResponse,
  SchemaUserSubscriptionResponse,
} from "@/shared/api";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { setAnalyticsTag, trackEvent } from "@/shared/lib/analytics";
import { loadPageSafely } from "@/features/auth";
import { usePaymentRedirect } from "@/features/payment";
import { rememberPlanPurchase } from "@/shared/lib/plan-purchase";
import {
  useActiveSubscription,
  usePurchaseSubscription,
  useSubscriptionPlans,
} from "./pricing-queries";
import { usePricingFeature } from "./use-pricing-feature";
import { isPurchasablePrice } from "./use-pricing";
import { parseCheckoutIntent } from "../model/checkout-intent";
import { getPlanAccess, resolvePlanTiers } from "../model/plan-tiers";

type CheckoutStatus = "loading" | "error" | "missing" | "ready";

/** The plan a visitor chose on the landing page, ready to pay for: the page after sign-up. */
export function useCheckout() {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { search } = useLocation();
  const intent = useMemo(() => parseCheckoutIntent(search), [search]);
  const kind = intent?.kind ?? "core";

  const plansState = useSubscriptionPlans(Boolean(intent), kind);
  const activeState = useActiveSubscription(Boolean(intent), kind);
  const purchaseState = usePurchaseSubscription();
  const { openPaymentUrl } = usePaymentRedirect();
  const { openPricingFeature } = usePricingFeature();

  const items = plansState.data?.items;
  const plans = useMemo(
    () => Array.from(items ?? []) as SchemaSubscriptionPlanResponse[],
    [items],
  );
  const tiers = useMemo(
    () =>
      resolvePlanTiers(
        plans,
        activeState.data as SchemaUserSubscriptionResponse | undefined,
        Date.now(),
        kind,
      ),
    [plans, activeState.data, kind],
  );

  // Only a paid, active plan with a real price can be bought here; the free plan never is.
  const plan = plans.find(
    (item) =>
      item.name === intent?.plan &&
      item.is_active !== false &&
      item.is_default !== true &&
      isPurchasablePrice(item),
  );

  let status: CheckoutStatus = "ready";
  if (!intent) status = "missing";
  else if (plansState.isError || activeState.isError) status = "error";
  else if (plansState.isLoading || activeState.isLoading) status = "loading";
  else if (!plan) status = "missing";

  useEffect(() => {
    if (status !== "ready" || !plan) return;
    setAnalyticsTag("checkout_plan", plan.name);
    trackEvent("checkout_view");
  }, [status, plan]);

  const pay = async () => {
    if (!plan) return;
    trackEvent("checkout_pay");
    const res = await purchaseState.purchase(plan.uuid);
    rememberPlanPurchase({ executionUuid: res.execution_uuid, kind });
    if (res.payment_url) {
      openPaymentUrl(res);
      return;
    }
    void loadPageSafely(`/payment/verify/${res.execution_uuid}`);
  };

  return {
    t,
    status,
    plan,
    tiers,
    access: plan ? getPlanAccess(plan, tiers) : "buy",
    hasPaidPlan: tiers.status !== "free",
    isPurchasing: purchaseState.isPending,
    pay,
    retry: () => {
      void plansState.refetch();
      void activeState.refetch();
    },
    openPlans: () => openPricingFeature({ kind }),
  };
}
