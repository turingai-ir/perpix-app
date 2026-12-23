import { Link as RouterLink } from "react-router";
import { ArrowUpLeftIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { usePricingFeature } from "@/features/pricing";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import type {
  SchemaGetWalletResponse,
  SchemaUserGetInfoResponse,
  SchemaUserSubscriptionResponse,
} from "@/shared/api";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { isStoreBuild } from "@/shared/lib/app-store";
import { formatJalaliDate } from "@/shared/lib/date";
import { formatTokenAmount } from "@/shared/utils";
import { DashboardAccountMetrics } from "./dashboard-account-metrics";
import { DashboardSectionHeader } from "./dashboard-parts";

interface DashboardAccountProps {
  captionSubscription?: SchemaUserSubscriptionResponse;
  isLoading: boolean;
  subscription?: SchemaUserSubscriptionResponse;
  user?: SchemaUserGetInfoResponse;
  wallet?: SchemaGetWalletResponse;
}

export function DashboardAccount({
  captionSubscription,
  isLoading,
  subscription,
  user,
  wallet,
}: DashboardAccountProps) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { openPricingFeature } = usePricingFeature();
  if (isLoading) return <Skeleton className="h-44 w-full rounded-card" />;
  const balance = formatTokenAmount(wallet?.balance_usdmicro ?? 0);
  const expiry = subscription?.expires_at
    ? formatJalaliDate(subscription.expires_at)
    : t("pages.root.dashboard.account.noExpiry");

  return (
    <Card
      variant="flat"
      padding="default"
      render={<section aria-labelledby="account-heading" />}
      data-dashboard-panel
      className="gap-3"
    >
      <DashboardSectionHeader
        eyebrow={t("pages.root.dashboard.account.eyebrow")}
        title={t("pages.root.dashboard.account.title")}
        titleId="account-heading"
        action={
          <Button
            size="xs"
            shape="pill"
            variant="ghost"
            render={
              <RouterLink
                to={APP_ROUTES_KEY.profile.settings.path}
                viewTransition
              />
            }
          >
            {t("pages.root.dashboard.actions.manage")}
            <ArrowUpLeftIcon aria-hidden />
          </Button>
        }
      />
      <DashboardAccountMetrics
        balance={balance}
        expiry={expiry}
        subscription={subscription}
        user={user}
      />
      <div className="flex items-center justify-between gap-3 rounded-card glass-flat px-inset py-2.5">
        <div className="flex min-w-0 flex-col">
          <small className="text-caption text-muted-foreground">
            {t("pages.root.dashboard.account.captionPlan")}
          </small>
          <strong className="truncate text-subhead">
            {captionSubscription && !captionSubscription.plan.is_default
              ? captionSubscription.plan.display_name
              : t("pages.root.dashboard.account.captionPlanFree")}
          </strong>
        </div>
        {isStoreBuild() ? null : (
          <Button
            size="xs"
            shape="pill"
            variant="tinted"
            onClick={() => openPricingFeature({ kind: "caption" })}
          >
            {t("pages.root.dashboard.account.captionPlanAction")}
            <ArrowUpLeftIcon aria-hidden />
          </Button>
        )}
      </div>
    </Card>
  );
}
