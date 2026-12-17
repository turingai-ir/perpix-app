import { type FC } from "react";
import {
  ArrowUpLeftIcon,
  CirclePlusIcon,
  CrownIcon,
  LockIcon,
  SparklesIcon,
} from "@animateicons/react/lucide";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Progress } from "@perpix/ui/components/progress";
import { Skeleton } from "@perpix/ui/components/skeleton";
import {
  pulseChildIcons,
  triggerChildIcons,
} from "@perpix/ui/lib/icon-animation";
import { usePlanTiers, usePricingFeature } from "@/features/pricing";
import { useLockedModelCount } from "@/features/generation";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { formatTokenAmount } from "@/shared/utils";

type PlanCardTone = "free" | "active" | "expiring" | "top";

const PREFIX = "pages.app.layout.sidebar.user.plan";

type AppLayoutSidebarPlanCardProps = {
  balanceUsdmicro: number;
  onOpenWalletCharge: () => void;
};

/** One account card: token balance with top-up, then the plan with its time left. */
const AppLayoutSidebarPlanCard: FC<AppLayoutSidebarPlanCardProps> = ({
  balanceUsdmicro,
  onOpenWalletCharge,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { openPricingFeature } = usePricingFeature();
  const { tiers, isLoading, isError } = usePlanTiers();
  const lockedModels = useLockedModelCount(["IMAGE", "VIDEO"]);

  if (isLoading) {
    return (
      <Skeleton className="h-[9.5rem] w-full rounded-2xl" aria-hidden="true" />
    );
  }
  if (isError || !tiers) {
    return (
      <Card render={<section />} variant="glass" padding="default">
        <div
          role="group"
          aria-label={t("pages.app.layout.sidebar.balanceCard.title")}
          className="flex items-center gap-2"
        >
          <div className="flex min-w-0 flex-1 flex-col leading-tight">
            <small className="text-caption text-muted-foreground">
              {t("pages.app.layout.sidebar.balanceCard.title")}
            </small>
            <span className="flex items-baseline gap-1 text-title-3 font-bold tabular-nums">
              <span dir="ltr">{formatTokenAmount(balanceUsdmicro)}</span>
              <small className="text-caption font-medium text-muted-foreground">
                {t("common.token")}
              </small>
            </span>
          </div>
          <Button
            variant="brand"
            size="icon-sm"
            shape="pill"
            aria-label={t(
              "pages.app.layout.sidebar.balanceCard.chargeWallet.title",
            )}
            title={t("pages.app.layout.sidebar.balanceCard.chargeWallet.title")}
            onClick={onOpenWalletCharge}
          >
            <CirclePlusIcon aria-hidden="true" className="size-4" />
          </Button>
        </div>
      </Card>
    );
  }

  const { status, currentPlan, nextPlan, daysLeft, remainingRatio } = tiers;
  const isFree = status === "free";
  const planName = currentPlan?.display_name ?? currentPlan?.name;
  const nextPlanName = nextPlan?.display_name ?? nextPlan?.name ?? "";
  const tone: PlanCardTone = resolveTone(status, tiers.isExpiring);

  const ctaLabel = (() => {
    if (isFree) return t(`${PREFIX}.subscribe`);
    if (tiers.isExpiring) return t(`${PREFIX}.renew`);
    if (nextPlan) return t(`${PREFIX}.upgradeTo`, { plan: nextPlanName });
    return null;
  })();

  const daysText = (() => {
    if (daysLeft === null) return null;
    if (daysLeft === 0) return t(`${PREFIX}.endsToday`);
    return t(`${PREFIX}.daysLeft`, { days: daysLeft.toLocaleString("fa-IR") });
  })();
  const ratioPercent = Math.round((remainingRatio ?? 0) * 100);

  return (
    <Card
      render={<section />}
      variant="glass"
      padding="default"
      data-tone={tone}
      className="group/plan gap-2.5 overflow-hidden bg-[radial-gradient(120%_90%_at_90%_0%,color-mix(in_srgb,var(--video-accent)_18%,transparent),transparent_62%)]"
      aria-label={t(`${PREFIX}.label`)}
      onMouseEnter={(e) => triggerChildIcons(e.currentTarget, true)}
      onMouseLeave={(e) => triggerChildIcons(e.currentTarget, false)}
      onPointerDown={(e) => pulseChildIcons(e.currentTarget)}
    >
      <div
        role="group"
        aria-label={t("pages.app.layout.sidebar.balanceCard.title")}
        className="flex items-center gap-2"
      >
        <div className="flex min-w-0 flex-1 flex-col leading-tight">
          <small className="text-caption text-muted-foreground">
            {t("pages.app.layout.sidebar.balanceCard.title")}
          </small>
          <span className="flex items-baseline gap-1 text-title-3 font-bold tabular-nums">
            <span dir="ltr">{formatTokenAmount(balanceUsdmicro)}</span>
            <small className="text-caption font-medium text-muted-foreground">
              {t("common.token")}
            </small>
          </span>
        </div>
        <Button
          variant="brand"
          size="icon-sm"
          shape="pill"
          aria-label={t(
            "pages.app.layout.sidebar.balanceCard.chargeWallet.title",
          )}
          title={t("pages.app.layout.sidebar.balanceCard.chargeWallet.title")}
          onClick={onOpenWalletCharge}
        >
          <CirclePlusIcon aria-hidden="true" className="size-4" />
        </Button>
      </div>
      <div className="flex items-center gap-2.5 border-t border-glass-edge-light pt-2.5">
        <span
          className="grid size-9 flex-none place-items-center rounded-control border border-glass-edge-light bg-linear-to-br from-primary to-accent-violet text-primary-foreground shadow-[0_6px_18px_color-mix(in_srgb,var(--primary)_36%,transparent)] inset-shadow-highlight [&_svg]:size-4"
          aria-hidden="true"
        >
          {isFree ? <SparklesIcon /> : <CrownIcon />}
        </span>
        <div className="flex min-w-0 flex-1 flex-col leading-snug">
          <small className="text-caption text-muted-foreground">
            {t(`${PREFIX}.label`)}
          </small>
          <strong className="truncate text-subhead font-bold">
            {isFree ? t(`${PREFIX}.freeTitle`) : planName}
          </strong>
        </div>
        {daysText ? (
          <Badge
            variant={tone === "expiring" ? "warning" : "tinted"}
            size="sm"
            className="flex-none"
          >
            {daysText}
          </Badge>
        ) : null}
      </div>

      {isFree ? (
        <div className="space-y-2">
          <p className="m-0 text-footnote leading-relaxed text-muted-foreground">
            {lockedModels > 0
              ? t(`${PREFIX}.freeHintLocked`, {
                  count: lockedModels.toLocaleString("fa-IR"),
                })
              : t(`${PREFIX}.freeHint`)}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {["زیرنویس خودکار فارسی", "تایپوگرافی متحرک", "مدل‌های 4K"].map(
              (perk) => (
                <span
                  key={perk}
                  className="inline-flex items-center gap-1 rounded-full border border-foreground/10 bg-background/50 px-2 py-0.5 text-caption text-muted-foreground"
                >
                  <LockIcon className="size-2.5" aria-hidden />
                  {perk}
                </span>
              ),
            )}
          </div>
        </div>
      ) : null}

      {!isFree && remainingRatio !== null ? (
        <Progress
          value={ratioPercent}
          variant={tone === "expiring" ? "warning" : "brand"}
          size="xs"
          aria-label={t(`${PREFIX}.progressLabel`)}
          aria-valuetext={daysText ?? undefined}
        />
      ) : null}

      {!isFree && !ctaLabel ? (
        <p className="m-0 text-footnote leading-relaxed text-muted-foreground">
          {t(`${PREFIX}.topHint`)}
        </p>
      ) : null}

      <Button
        type="button"
        variant="brand"
        size="default"
        onClick={() => openPricingFeature({ kind: "caption" })}
        className="w-full justify-between"
      >
        <span>{t(`${PREFIX}.captionPlans`)}</span>
        <SparklesIcon aria-hidden="true" />
      </Button>

      {ctaLabel ? (
        <Button
          type="button"
          variant={tone === "expiring" ? "brand" : "outline"}
          size="sm"
          onClick={() => openPricingFeature({ kind: "core" })}
          className="w-full justify-between"
        >
          <span>{ctaLabel}</span>
          <ArrowUpLeftIcon aria-hidden="true" />
        </Button>
      ) : null}
    </Card>
  );
};

function resolveTone(
  status: "free" | "upgradable" | "top",
  isExpiring: boolean,
): PlanCardTone {
  if (status === "free") return "free";
  if (isExpiring) return "expiring";
  return status === "top" ? "top" : "active";
}

export default AppLayoutSidebarPlanCard;
