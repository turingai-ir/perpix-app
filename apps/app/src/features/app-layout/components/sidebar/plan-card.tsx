import { memo, type FC } from "react";
import {
  ArrowUpLeftIcon,
  CrownIcon,
  SparklesIcon,
} from "@animateicons/react/lucide";

import { edition } from "#edition";
import { Badge } from "@perpix/ui/components/badge";
import { Button } from "@perpix/ui/components/button";
import { Card } from "@perpix/ui/components/card";
import { Progress } from "@perpix/ui/components/progress";
import { Skeleton } from "@perpix/ui/components/skeleton";
import {
  iconAnimationProps,
  pulseChildIcons,
  triggerChildIcons,
} from "@perpix/ui/lib/icon-animation";
import { usePlanTiers, usePricingFeature } from "@/features/pricing";
import type { SchemaSubscriptionKind } from "@/shared/api";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { isStoreBuild } from "@/shared/lib/app-store";
import { cn } from "@/shared/lib/utils";
import { PlanCardBalance } from "./plan-card-balance";

type PlanCardTone = "free" | "active" | "expiring" | "top";

const PREFIX = "pages.app.layout.sidebar.user.plan";

type AppLayoutSidebarPlanCardProps = {
  /** Left out where nothing is paid for from the wallet; then the balance is not shown either. */
  onOpenWalletCharge?: () => void;
  /** `flat` on a surface that is glass already, such as a sheet. */
  surface?: "glass" | "flat";
};

/** One account card: token balance with top-up, then the plan with its time left. */
const AppLayoutSidebarPlanCard: FC<AppLayoutSidebarPlanCardProps> = ({
  onOpenWalletCharge,
  surface = "glass",
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { openPricingFeature } = usePricingFeature();
  const canPurchase = !isStoreBuild();
  const [mainKind] = edition.planKinds;
  const states = {
    core: usePlanTiers(edition.planKinds.includes("core"), "core"),
    caption: usePlanTiers(edition.planKinds.includes("caption"), "caption"),
  };
  const isPaid = (kind: SchemaSubscriptionKind) =>
    edition.planKinds.includes(kind) &&
    (states[kind].tiers?.status ?? "free") !== "free";
  // The plan the user has comes first; the edition's main one stands in for a free user.
  const paidKinds = edition.planKinds.filter(isPaid);
  const shownKind = paidKinds[0] ?? mainKind;
  const otherPlan = paidKinds[1]
    ? states[paidKinds[1]].tiers?.currentPlan
    : null;
  const { tiers } = states[shownKind];

  const isWaiting =
    states[mainKind].isLoading ||
    // A plan of the other kind only changes what is shown when there is none of the main one.
    (!isPaid(mainKind) &&
      edition.planKinds.some((kind) => states[kind].isLoading));
  if (isWaiting) {
    if (!onOpenWalletCharge) {
      return (
        <Skeleton className="h-38 w-full rounded-2xl" aria-hidden="true" />
      );
    }
    // The balance does not depend on the plans, so a slow answer about them must not hide it.
    return (
      <Card render={<section />} variant={surface} padding="default">
        <PlanCardBalance onOpenWalletCharge={onOpenWalletCharge} />
        <Skeleton className="h-24 w-full rounded-control" aria-hidden="true" />
      </Card>
    );
  }
  if (!tiers) {
    if (!onOpenWalletCharge) return null;
    return (
      <Card render={<section />} variant={surface} padding="default">
        <PlanCardBalance onOpenWalletCharge={onOpenWalletCharge} />
      </Card>
    );
  }

  const { status, currentPlan, daysLeft, remainingRatio } = tiers;
  const isFree = status === "free";
  const planName = currentPlan?.display_name ?? currentPlan?.name;
  const tone: PlanCardTone = resolveTone(status, tiers.isExpiring);

  const coreLabel = (() => {
    const core = states.core.tiers;
    if (!core || !edition.planKinds.includes("core")) return null;
    if (core.status === "free") return t(`${PREFIX}.subscribe`);
    if (core.isExpiring) return t(`${PREFIX}.renew`);
    const next = core.nextPlan;
    return next
      ? t(`${PREFIX}.upgradeTo`, { plan: next.display_name ?? next.name })
      : null;
  })();
  // Who already has a subtitle plan is not sold one at the top of their voice, until it runs out.
  const isCaptionSettled =
    isPaid("caption") && !states.caption.tiers?.isExpiring;

  const daysText = (() => {
    if (daysLeft === null) return null;
    if (daysLeft === 0) return t(`${PREFIX}.endsToday`);
    return t(`${PREFIX}.daysLeft`, { days: daysLeft.toLocaleString("fa-IR") });
  })();
  const ratioPercent = Math.round((remainingRatio ?? 0) * 100);

  return (
    <Card
      render={<section />}
      variant={surface}
      padding="default"
      data-tone={tone}
      className="group/plan gap-2.5 overflow-hidden bg-[radial-gradient(120%_90%_at_90%_0%,color-mix(in_srgb,var(--plan-accent)_18%,transparent),transparent_62%)] data-[tone=top]:border-plan-ring"
      aria-label={t(`${PREFIX}.label`)}
      onMouseEnter={(e) => triggerChildIcons(e.currentTarget, true)}
      onMouseLeave={(e) => triggerChildIcons(e.currentTarget, false)}
      onPointerDown={(e) => pulseChildIcons(e.currentTarget)}
    >
      {onOpenWalletCharge ? (
        <PlanCardBalance onOpenWalletCharge={onOpenWalletCharge} />
      ) : null}
      <div
        className={cn(
          "flex items-center gap-2.5",
          onOpenWalletCharge && "border-t border-glass-edge-light pt-2.5",
        )}
      >
        <span
          className={cn(
            "grid size-9 flex-none place-items-center rounded-control border border-glass-edge-light inset-shadow-highlight [&_svg]:size-4",
            isFree
              ? "bg-linear-to-br from-primary to-accent-violet text-primary-foreground"
              : "bg-(image:--plan-cta-gradient) text-night-foreground",
          )}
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
          {otherPlan ? (
            <small className="truncate text-caption text-muted-foreground">
              {t(`${PREFIX}.also`, {
                plan: otherPlan.display_name ?? otherPlan.name,
              })}
            </small>
          ) : null}
        </div>
        {daysText ? (
          <Badge
            variant={tone === "expiring" ? "warning" : "plan"}
            size="sm"
            className="flex-none"
          >
            {daysText}
          </Badge>
        ) : null}
      </div>

      {!isFree && remainingRatio !== null ? (
        <Progress
          value={ratioPercent}
          variant={tone === "expiring" ? "warning" : "brand"}
          size="xs"
          aria-label={t(`${PREFIX}.progressLabel`)}
          aria-valuetext={daysText ?? undefined}
        />
      ) : null}

      {canPurchase ? (
        <Button
          type="button"
          variant={isCaptionSettled ? "subtle" : "brand"}
          size="sm"
          onClick={() => openPricingFeature({ kind: "caption" })}
          className="w-full justify-between"
        >
          <span>{t(`${PREFIX}.captionPlans`)}</span>
          <SparklesIcon aria-hidden="true" />
        </Button>
      ) : null}

      {canPurchase && coreLabel ? (
        <button
          type="button"
          onClick={() => openPricingFeature({ kind: "core" })}
          {...iconAnimationProps()}
          className="flex w-full cursor-pointer items-center justify-between px-1 text-caption font-medium text-muted-foreground transition-colors hover:text-foreground pointer-coarse:min-h-touch"
        >
          <span>{coreLabel}</span>
          <ArrowUpLeftIcon className="size-3.5" aria-hidden="true" />
        </button>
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

export default memo(AppLayoutSidebarPlanCard);
