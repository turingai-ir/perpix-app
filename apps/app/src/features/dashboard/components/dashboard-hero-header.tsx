import type { FC } from "react";
import { Link as RouterLink } from "react-router";
import {
  CoinsIcon,
  CrownIcon,
  SparklesIcon,
} from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { Skeleton } from "@perpix/ui/components/skeleton";
import { Typography } from "@perpix/ui/components/typography";
import { APP_ROUTES_KEY } from "@/app/router/routes";
import { usePricingFeature } from "@/features/pricing";
import type {
  SchemaAiTaskResponse,
  SchemaFileManagerUserFilesResponse,
  SchemaGetWalletResponse,
  SchemaUserGetInfoResponse,
  SchemaUserSubscriptionResponse,
} from "@/shared/api";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { formatTokenAmount } from "@/shared/utils";
import { resolveSmartTitleKey } from "../model/dashboard-hero-copy";

const getRemainingDays = (expiresAt?: string | null): number | null => {
  if (!expiresAt) return null;
  const diffMs = new Date(expiresAt).getTime() - Date.now();
  if (Number.isNaN(diffMs) || diffMs <= 0) return null;
  return Math.ceil(diffMs / 86_400_000);
};

interface DashboardHeroHeaderProps {
  user?: SchemaUserGetInfoResponse;
  wallet?: SchemaGetWalletResponse;
  subscription?: SchemaUserSubscriptionResponse;
  captionSubscription?: SchemaUserSubscriptionResponse;
  tasks: readonly SchemaAiTaskResponse[];
  files: readonly SchemaFileManagerUserFilesResponse["files"][number][];
  isOnline: boolean;
  isUserLoading: boolean;
  isWalletLoading: boolean;
  isSubscriptionLoading: boolean;
  isWorking: boolean;
}

export const DashboardHeroHeader: FC<DashboardHeroHeaderProps> = ({
  user,
  wallet,
  subscription,
  captionSubscription,
  tasks,
  files,
  isOnline,
  isUserLoading,
  isWalletLoading,
  isSubscriptionLoading,
  isWorking,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { openPricingFeature } = usePricingFeature();

  const rawName = user?.name?.trim() ?? "";
  const firstName = rawName.split(/\s+/)[0] || "";
  const hasName = firstName.length > 0;
  const displayName = hasName
    ? firstName
    : t("pages.root.dashboard.welcome.defaultName");

  const isPaidPlan = Boolean(subscription && !subscription.plan.is_default);
  const hasCaptionPlan = Boolean(
    captionSubscription && !captionSubscription.plan.is_default,
  );
  const balanceUsdmicro = wallet?.balance_usdmicro ?? 0;
  const balance = formatTokenAmount(balanceUsdmicro);
  const daysRemaining = isPaidPlan
    ? getRemainingDays(subscription?.expires_at)
    : null;
  const isExpiringSoon = daysRemaining !== null && daysRemaining <= 5;

  const titleKey = resolveSmartTitleKey({
    isOnline,
    isWorking,
    isPaidPlan,
    hasCaptionPlan,
    isWalletLoading,
    balanceUsdmicro,
    daysRemaining,
    tasks,
    files,
    captionSubscription,
  });

  let subtitle = t("pages.root.dashboard.welcome.freePrompt");
  if (isWorking) {
    subtitle = t("pages.root.dashboard.welcome.working");
  } else if (isPaidPlan) {
    subtitle = isExpiringSoon
      ? t("pages.root.dashboard.welcome.expiringSoon", {
          days: daysRemaining,
        })
      : t("pages.root.dashboard.welcome.proPrompt");
  } else if (!isWalletLoading && balanceUsdmicro <= 0) {
    subtitle = t("pages.root.dashboard.welcome.emptyBalancePrompt");
  }

  return (
    <header className="glass-flat flex flex-col gap-3 rounded-card border border-foreground/10 p-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5 sm:py-4">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          {isUserLoading ? (
            <Skeleton className="h-6 w-36 rounded-lg" />
          ) : (
            <Typography variant="title-2" render={<h1 />} truncate>
              {t(`pages.root.dashboard.welcome.smartTitle.${titleKey}`, {
                name: displayName,
                days: daysRemaining ?? 0,
              })}
            </Typography>
          )}

          {isSubscriptionLoading ? (
            <Skeleton className="h-5 w-20 rounded-full" />
          ) : isPaidPlan ? (
            <Badge variant="tinted" size="sm" className="gap-1">
              <CrownIcon className="size-3" aria-hidden />
              {subscription?.plan.display_name}
            </Badge>
          ) : (
            <Badge variant="outline" size="sm" className="text-muted-foreground">
              {t("pages.root.dashboard.welcome.freeBadge")}
            </Badge>
          )}

          {!isUserLoading && !hasName && (
            <RouterLink
              to={APP_ROUTES_KEY.profile.settings.path}
              prefetch="intent"
              viewTransition
              className="text-caption font-medium text-primary hover:underline"
            >
              {t("pages.root.dashboard.welcome.completeName")}
            </RouterLink>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Typography variant="footnote" tone="muted" truncate>
            {subtitle}
          </Typography>
          {isPaidPlan && isExpiringSoon && (
            <button
              type="button"
              onClick={() => openPricingFeature()}
              className="cursor-pointer text-caption font-semibold text-primary hover:underline"
            >
              {t("pages.root.dashboard.welcome.renewCta")}
            </button>
          )}
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-2">
        {!isSubscriptionLoading && !hasCaptionPlan && (
          <Button
            variant="brand"
            size="sm"
            shape="pill"
            onClick={() => openPricingFeature({ kind: "caption" })}
            className="gap-1.5"
          >
            <SparklesIcon className="size-3.5" aria-hidden />
            <span>اشتراک زیرنویس و استودیو</span>
          </Button>
        )}

        <Button
          variant="glass"
          size="sm"
          shape="pill"
          nativeButton={false}
          render={
            <RouterLink
              to={APP_ROUTES_KEY.profile.walletTransactions.path}
              prefetch="intent"
              viewTransition
            />
          }
          className="shrink-0 gap-1.5"
        >
          <CoinsIcon className="size-4 text-primary" aria-hidden />
          {isWalletLoading ? (
            <Skeleton className="h-3.5 w-14 rounded-full" />
          ) : (
            <Typography
              render={<span />}
              variant="footnote"
              weight="semibold"
              numeric
            >
              {t("pages.root.dashboard.tokenPill", { balance })}
            </Typography>
          )}
        </Button>
      </div>
    </header>
  );
};
