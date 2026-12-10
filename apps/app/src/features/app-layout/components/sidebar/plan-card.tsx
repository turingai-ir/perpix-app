import { type FC } from "react";
import {
  ArrowUpLeftIcon,
  CrownIcon,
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
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

type PlanCardTone = "free" | "active" | "expiring" | "top";

const PREFIX = "pages.app.layout.sidebar.user.plan";

const AppLayoutSidebarPlanCard: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { openPricingFeature } = usePricingFeature();
  const { tiers, isLoading, isError } = usePlanTiers();

  if (isLoading) {
    return (
      <Skeleton className="h-[7.6rem] w-full rounded-2xl" aria-hidden="true" />
    );
  }
  if (isError || !tiers) return null;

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
      <div className="flex items-center gap-2.5">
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
        <p className="m-0 text-footnote leading-relaxed text-muted-foreground">
          {t(`${PREFIX}.freeHint`)}
        </p>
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

      {ctaLabel ? (
        <Button
          type="button"
          variant={isFree || tone === "expiring" ? "brand" : "tinted"}
          size="default"
          onClick={() => openPricingFeature()}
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
