import type { FC } from "react";
import { Link } from "react-router";

import { APP_ROUTES_KEY } from "@/app/router/routes";
import { LegalLink, SUPPORT_EMAIL, supportMailto } from "@/features/legal";
import ErrorSection from "@/shared/components/error-section";
import LoadingSection from "@/shared/components/loading-section";
import { cn } from "@/shared/lib/utils";
import { Button, buttonVariants } from "@perpix/ui/components/button";
import { useCheckout } from "../hooks/use-checkout";
import PricingPlanAction from "./pricing-plan-action";
import PricingPlanCard from "./pricing-plan-card";

/** Where the landing page's "buy" button ends up: the chosen plan, one tap from the payment gateway. */
export const CheckoutPage: FC = () => {
  const checkout = useCheckout();
  const { t, status, plan, tiers, access, hasPaidPlan } = checkout;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 pt-[calc(2rem+env(safe-area-inset-top))] pb-8 sm:pt-[calc(3rem+env(safe-area-inset-top))] sm:pb-12">
      <header className="space-y-2 text-center">
        <h1 className="text-2xl font-extrabold sm:text-3xl">
          {t("features.pricing.checkout.title")}
        </h1>
        <p className="text-muted-foreground">
          {t("features.pricing.checkout.description")}
        </p>
      </header>

      {status === "loading" ? <LoadingSection variant="dialog" /> : null}
      {status === "error" ? <ErrorSection onRetry={checkout.retry} /> : null}

      {status === "missing" ? (
        <div role="status" className="space-y-4 text-center">
          <h2 className="text-lg font-medium">
            {t("features.pricing.checkout.missingTitle")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t("features.pricing.checkout.missingDescription")}
          </p>
          <Button type="button" variant="brand" onClick={checkout.openPlans}>
            {t("features.pricing.checkout.viewPlans")}
          </Button>
        </div>
      ) : null}

      {status === "ready" && plan ? (
        <PricingPlanCard
          plan={plan}
          isCurrent={access === "current"}
          hasPrice
          isLocked={access === "lower"}
          daysLeft={access === "current" ? tiers.daysLeft : null}
        >
          <PricingPlanAction
            kind={access}
            isRecommended={plan.is_recommended}
            needsConfirm={hasPaidPlan}
            isPending={checkout.isPurchasing}
            isDisabled={checkout.isPurchasing}
            onPurchase={checkout.pay}
          />
        </PricingPlanCard>
      ) : null}

      <Link
        to={APP_ROUTES_KEY.app.path}
        className={cn(buttonVariants({ variant: "ghost" }), "self-center")}
      >
        {t("features.pricing.checkout.later")}
      </Link>

      <footer className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-caption text-muted-foreground">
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
    </div>
  );
};

export default CheckoutPage;
