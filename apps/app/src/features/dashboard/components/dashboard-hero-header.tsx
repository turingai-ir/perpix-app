import { isStoreBuild } from "@/shared/lib/app-store";
import type { FC } from "react";
import { Link as RouterLink } from "react-router";
import { CrownIcon } from "@animateicons/react/lucide";

import { Badge } from "@perpix/ui/components/badge";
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

  return (
    <header className="flex flex-col gap-1 px-1">
      <div className="flex flex-wrap items-center gap-2">
        {isUserLoading ? (
          <Skeleton className="h-7 w-36 rounded-lg" />
        ) : (
          <Typography variant="large-title" render={<h1 />}>
            {t("pages.root.dashboard.welcome.greeting", {
              name: displayName,
            })}
          </Typography>
        )}

        {isSubscriptionLoading ? (
          <Skeleton className="h-5 w-16 rounded-full" />
        ) : isPaidPlan ? (
          <Badge variant="tinted" size="sm" className="gap-1">
            <CrownIcon className="size-3" aria-hidden />
            {subscription?.plan.display_name}
          </Badge>
        ) : null}

        {!isUserLoading && !hasName && (
          <RouterLink
            to={APP_ROUTES_KEY.profile.settings.path}
            prefetch="intent"
            viewTransition
            className="inline-flex min-h-touch pressable items-center rounded-control px-1 text-caption font-medium text-primary focus-ring hover-capable:hover:underline"
          >
            {t("pages.root.dashboard.welcome.completeName")}
          </RouterLink>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Typography variant="subhead" tone="muted">
          {t(`pages.root.dashboard.welcome.smartTitle.${titleKey}`, {
            days: daysRemaining ?? 0,
          })}
        </Typography>
        {isPaidPlan && isExpiringSoon && !isStoreBuild() && (
          <button
            type="button"
            onClick={() => openPricingFeature()}
            className="inline-flex min-h-touch pressable cursor-pointer items-center rounded-control px-1 text-caption font-semibold text-primary focus-ring hover-capable:hover:underline"
          >
            {t("pages.root.dashboard.welcome.renewCta")}
          </button>
        )}
      </div>
    </header>
  );
};
