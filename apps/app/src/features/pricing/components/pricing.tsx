import { edition } from "#edition";
import type { FC } from "react";

import { Button } from "@perpix/ui/components/button";
import { ScrollArea } from "@perpix/ui/components/scroll-area";
import { Tabs, TabsList, TabsTrigger } from "@perpix/ui/components/tabs";
import { LegalLink, SUPPORT_EMAIL, supportMailto } from "@/features/legal";
import type { SchemaSubscriptionKind } from "@/shared/api";
import LoadingSection from "@/shared/components/loading-section";
import ErrorSection from "@/shared/components/error-section";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@perpix/ui/components/sheet";
import { usePricing, isPurchasablePrice } from "../hooks/use-pricing";
import PricingPlanCard from "./pricing-plan-card";
import PricingPlanAction from "./pricing-plan-action";
import { getPlanAccess } from "../model/plan-tiers";

export const PricingFeature: FC = () => {
  const {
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
    headerTitle,
    headerDescription,
    headerParams,
    getLevel,
    handlePurchasePlan,
    isPurchasePending,
    isPurchasingPlan,
  } = usePricing();

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side="bottom"
        detent="full"
        closeLabel={t("common.close")}
        className="flex h-dvh w-full flex-col overflow-hidden"
      >
        <SheetHeader className="px-4 pt-4 pb-2 sm:px-6 sm:pt-5 sm:pb-3">
          <SheetTitle className="text-center text-xl sm:text-3xl">
            {t(headerTitle, headerParams)}
          </SheetTitle>
          <SheetDescription className="text-center text-sm sm:text-base">
            {t(headerDescription, headerParams)}
          </SheetDescription>
        </SheetHeader>

        {edition.planKinds.length > 1 && (
          <Tabs
            value={kind}
            onValueChange={(value) =>
              handleKindChange(value as SchemaSubscriptionKind)
            }
            className="px-4 pb-2 sm:px-6"
          >
            <TabsList
              variant="segmented"
              aria-label={t("features.pricing.kindsLabel")}
            >
              <TabsTrigger value="caption">
                {t("features.pricing.kinds.caption")}
              </TabsTrigger>
              <TabsTrigger value="core">
                {t("features.pricing.kinds.core")}
              </TabsTrigger>
            </TabsList>
          </Tabs>
        )}

        {open && plansState.isLoading ? (
          <LoadingSection variant="dialog" />
        ) : null}

        {open && plansState.isError ? (
          <ErrorSection onRetry={() => plansState.refetch()} />
        ) : null}

        {open && plansState.isSuccess && plans.length === 0 ? (
          <ScrollArea
            className="flex min-h-0 flex-1 flex-col"
            viewportClassName="h-auto min-h-0 flex-1"
          >
            <div className="flex flex-col items-center gap-6 px-6 py-8 text-center">
              {isTopTier && tiers.currentPlan ? (
                <div className="w-full max-w-sm">
                  <PricingPlanCard
                    plan={tiers.currentPlan}
                    isCurrent
                    hasPrice={isPurchasablePrice(tiers.currentPlan)}
                  >
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      className="w-full"
                      onClick={closePricingFeature}
                    >
                      {t("features.pricing.close")}
                    </Button>
                  </PricingPlanCard>
                </div>
              ) : null}
              <div role="status" className="max-w-md space-y-2">
                <h3 className="text-lg font-medium">
                  {t(
                    isTopTier
                      ? "features.pricing.topTierTitle"
                      : "features.pricing.emptyTitle",
                  )}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {t(
                    isTopTier
                      ? "features.pricing.topTierDescription"
                      : "features.pricing.emptyDescription",
                  )}
                </p>
              </div>
              {isTopTier ? null : (
                <Button
                  type="button"
                  variant="outline"
                  onClick={closePricingFeature}
                >
                  {t("features.pricing.close")}
                </Button>
              )}
            </div>
          </ScrollArea>
        ) : null}

        {open && plansState.isSuccess && plans.length > 0 ? (
          <ScrollArea
            className="h-0 min-h-0 flex-1 overflow-hidden"
            viewportClassName="h-full touch-pan-y overscroll-contain"
          >
            <div className="mx-auto flex w-full max-w-(--breakpoint-xl) flex-col gap-5 px-4 pt-4 pb-10 sm:px-6 sm:pt-6 lg:grid lg:grid-cols-[repeat(auto-fit,minmax(18rem,1fr))] lg:gap-6">
              {plans.map((plan) => (
                <PricingPlanCard
                  key={plan.uuid}
                  plan={plan}
                  isCurrent={
                    plan.uuid === tiers.currentPlan?.uuid && hasPaidPlan
                  }
                  hasPrice={isPurchasablePrice(plan)}
                  isLocked={getPlanAccess(plan, tiers) === "lower"}
                  daysLeft={
                    plan.uuid === tiers.currentPlan?.uuid && hasPaidPlan
                      ? tiers.daysLeft
                      : null
                  }
                  level={getLevel(plan.uuid)}
                >
                  <PricingPlanAction
                    kind={getPlanAccess(plan, tiers)}
                    isRecommended={plan.is_recommended}
                    needsConfirm={hasPaidPlan}
                    isPending={isPurchasingPlan(plan.uuid)}
                    isDisabled={isPurchasePending || !isPurchasablePrice(plan)}
                    onPurchase={() => handlePurchasePlan(plan.uuid)}
                  />
                </PricingPlanCard>
              ))}
            </div>
            <footer className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 px-4 pb-8 text-caption text-muted-foreground">
              <LegalLink
                document="terms"
                className="underline-offset-4 hover:text-foreground hover:underline"
              >
                {t("pages.legal.settings.terms")}
              </LegalLink>
              <LegalLink
                document="privacy"
                className="underline-offset-4 hover:text-foreground hover:underline"
              >
                {t("pages.legal.settings.privacy")}
              </LegalLink>
              <a
                href={supportMailto()}
                className="underline-offset-4 hover:text-foreground hover:underline"
              >
                <bdi dir="ltr">{SUPPORT_EMAIL}</bdi>
              </a>
            </footer>
          </ScrollArea>
        ) : null}
      </SheetContent>
    </Sheet>
  );
};

export default PricingFeature;
