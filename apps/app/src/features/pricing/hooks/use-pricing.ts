import { useCallback, useMemo } from "react";
import { useAtomValue } from "jotai";

import { useAppTranslate } from "@/shared/hooks";
import { useReactQueryApi } from "@/shared/hooks/app";
import { APP_I18_KEYS } from "@/shared/i18n";
import type {
  SchemaSubscriptionPlanListResponse,
  SchemaSubscriptionKind,
  SchemaSubscriptionPlanResponse,
  SchemaUserSubscriptionResponse,
} from "@/shared/api";
import { loadPageSafely } from "@/features/auth";
import { usePaymentRedirect } from "@/features/payment";
import { rememberPlanPurchase } from "@/shared/lib/plan-purchase";
import {
  useActiveSubscription,
  usePurchaseSubscription,
  useSubscriptionPlans,
} from "./pricing-queries";
import { usePricingFeature } from "./use-pricing-feature";
import { pricingFeatureAtom } from "./pricing-state";
import { resolvePlanTiers } from "../model/plan-tiers";
import { studioBenefits } from "../model/studio-benefits";

const normalizeList = <T>(value: unknown): T[] => {
  if (!value) return [];
  return Array.isArray(value) ? [...value] : Array.from(value as ArrayLike<T>);
};

export const isPurchasablePrice = (plan: SchemaSubscriptionPlanResponse) =>
  typeof plan.base_price_irr === "number" &&
  Number.isSafeInteger(plan.base_price_irr) &&
  typeof plan.discounted_price_irr === "number" &&
  Number.isSafeInteger(plan.discounted_price_irr);

const HEADER_KEYS = {
  default: {
    title: "features.pricing.title",
    description: "features.pricing.description",
  },
  upgrade: {
    title: "features.pricing.upgradeTitle",
    description: "features.pricing.upgradeDescription",
  },
  renew: {
    title: "features.pricing.renewTitle",
    description: "features.pricing.renewDescription",
  },
  captionDefault: {
    title: "features.pricing.captionTitle",
    description: "features.pricing.captionDescription",
  },
  coreFree: {
    title: "features.pricing.coreFreeTitle",
    description: "features.pricing.coreFreeDescription",
  },
  captionFree: {
    title: "features.pricing.captionFreeTitle",
    description: "features.pricing.captionFreeDescription",
  },
  captionRenew: {
    title: "features.pricing.captionRenewTitle",
    description: "features.pricing.captionRenewDescription",
  },
} as const;

const getHeaderKey = ({
  isCaption,
  hasPaidPlan,
  isExpiring,
}: {
  isCaption: boolean;
  hasPaidPlan: boolean;
  isExpiring: boolean;
}): keyof typeof HEADER_KEYS => {
  if (isCaption) return hasPaidPlan ? "captionRenew" : "captionDefault";
  if (!hasPaidPlan) return "default";
  return isExpiring ? "renew" : "upgrade";
};

export function usePricing() {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { open, kind, requiredModelNames, requiredScopes } =
    useAtomValue(pricingFeatureAtom);
  const { openPricingFeature, closePricingFeature } = usePricingFeature();

  const plansState = useSubscriptionPlans(open, kind);
  const activeSubscriptionState = useActiveSubscription(open, kind);
  const purchaseSubscriptionState = usePurchaseSubscription();
  const { openPaymentUrl } = usePaymentRedirect();

  const planItems = useMemo(
    () =>
      normalizeList<SchemaSubscriptionPlanListResponse["items"][number]>(
        plansState.data?.items,
      ),
    [plansState.data?.items],
  );

  const tiers = useMemo(
    () =>
      resolvePlanTiers(
        planItems as readonly SchemaSubscriptionPlanResponse[],
        activeSubscriptionState.data as
          | SchemaUserSubscriptionResponse
          | undefined,
        Date.now(),
        kind,
      ),
    [activeSubscriptionState.data, kind, planItems],
  );

  const hasRequirements =
    requiredScopes.length > 0 || requiredModelNames.length > 0;

  const plans = useMemo(() => {
    const candidates = hasRequirements
      ? [
          ...(tiers.canRenew && tiers.currentPlan ? [tiers.currentPlan] : []),
          ...tiers.upgrades,
        ]
      : tiers.ladder;
    return candidates.filter(
      (plan) =>
        requiredScopes.every((scope) => plan.scopes.includes(scope)) &&
        // A paid plan opens every model; only the free plan lists them.
        (!plan.is_default ||
          !requiredModelNames.length ||
          requiredModelNames.some((modelName) =>
            plan.allowed_models.includes(modelName),
          )),
    );
  }, [hasRequirements, requiredModelNames, requiredScopes, tiers]);

  const hasPaidPlan = tiers.status !== "free";
  const isTopTier = hasPaidPlan && tiers.status === "top" && !hasRequirements;
  const isCaption = kind === "caption";
  const { useQuery } = useReactQueryApi();
  const freeCorePlan =
    !hasPaidPlan && !isCaption ? activeSubscriptionState.data?.plan : undefined;
  const modelsState = useQuery(
    "get",
    "/api/v1/ai-registry/models",
    { params: { query: {} } },
    { enabled: open && !!freeCorePlan },
  );
  const lockedModelCount = freeCorePlan
    ? (
        (modelsState.data ?? []) as unknown as ReadonlyArray<{ name: string }>
      ).filter(
        (model) =>
          !(freeCorePlan.allowed_models as readonly string[]).includes(
            model.name,
          ),
      ).length
    : 0;
  const freeCaptionPlan =
    !hasPaidPlan && isCaption ? activeSubscriptionState.data?.plan : undefined;
  const dailySubtitles = freeCaptionPlan
    ? studioBenefits(
        freeCaptionPlan as unknown as SchemaSubscriptionPlanResponse,
      )?.subtitleLimits?.find(({ key }) => key === "dailyCount")?.value
    : undefined;

  // A free user hears what their own plan is missing, in numbers; without the numbers the general text stays.
  let headerKey = getHeaderKey({
    isCaption,
    hasPaidPlan,
    isExpiring: tiers.isExpiring,
  });
  let headerParams: { count: string } | undefined;
  if (lockedModelCount > 0 && !hasRequirements) {
    headerKey = "coreFree";
    headerParams = { count: lockedModelCount.toLocaleString("fa-IR") };
  } else if (dailySubtitles) {
    headerKey = "captionFree";
    headerParams = { count: dailySubtitles.toLocaleString("fa-IR") };
  }

  const getLevel = (uuid: string) => {
    const index = tiers.ladder.findIndex((item) => item.uuid === uuid);
    return index < 0
      ? undefined
      : { position: index + 1, total: tiers.ladder.length };
  };

  const handlePurchasePlan = useCallback(
    async (planId: string) => {
      const res = await purchaseSubscriptionState.purchase(planId);
      rememberPlanPurchase({ executionUuid: res.execution_uuid, kind });
      if (res.payment_url) {
        openPaymentUrl(res);
      } else {
        closePricingFeature();
        void loadPageSafely(`/payment/verify/${res.execution_uuid}`);
      }
    },
    [purchaseSubscriptionState, openPaymentUrl, closePricingFeature, kind],
  );

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (nextOpen) {
        openPricingFeature({ kind, requiredModelNames, requiredScopes });
        return;
      }
      closePricingFeature();
    },
    [
      closePricingFeature,
      kind,
      openPricingFeature,
      requiredModelNames,
      requiredScopes,
    ],
  );

  // Switching the plan kind drops what the old one required: those scopes belong to the other product.
  const handleKindChange = useCallback(
    (nextKind: SchemaSubscriptionKind) => {
      if (nextKind !== kind) openPricingFeature({ kind: nextKind });
    },
    [kind, openPricingFeature],
  );

  return {
    t,
    open,
    handleOpenChange,
    kind,
    handleKindChange,
    closePricingFeature,
    plansState,
    plans,
    tiers,
    hasPaidPlan,
    isTopTier,
    headerTitle: HEADER_KEYS[headerKey].title,
    headerDescription: HEADER_KEYS[headerKey].description,
    headerParams,
    getLevel,
    handlePurchasePlan,
    isPurchasePending: purchaseSubscriptionState.isPending,
    isPurchasingPlan: (planUuid: string) =>
      purchaseSubscriptionState.isPending &&
      purchaseSubscriptionState.variables?.body.plan_uuid === planUuid,
  };
}
