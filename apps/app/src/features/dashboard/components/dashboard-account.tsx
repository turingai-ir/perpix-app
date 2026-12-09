import { Link as RouterLink } from "react-router";
import { ArrowUpLeftIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import type {
  SchemaGetWalletResponse,
  SchemaUserGetInfoResponse,
  SchemaUserSubscriptionResponse,
} from "@/shared/api";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { dayjs } from "@/shared/lib/dayjs";
import { formatTokenAmount } from "@/shared/utils";
import { DashboardAccountMetrics } from "./dashboard-account-metrics";
import { DashboardSectionHeader } from "./dashboard-parts";

interface DashboardAccountProps {
  isLoading: boolean;
  subscription?: SchemaUserSubscriptionResponse;
  user?: SchemaUserGetInfoResponse;
  wallet?: SchemaGetWalletResponse;
}

export function DashboardAccount({
  isLoading,
  subscription,
  user,
  wallet,
}: DashboardAccountProps) {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  if (isLoading) return <Skeleton className="h-44 w-full rounded-card" />;
  const balance = formatTokenAmount(wallet?.balance_usdmicro ?? 0);
  const expiry = subscription?.expires_at
    ? dayjs(subscription.expires_at)
        .calendar("jalali")
        .locale("fa")
        .format("YYYY/MM/DD")
    : t("pages.root.dashboard.account.noExpiry");

  return (
    <Card
      variant="glass"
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
    </Card>
  );
}
