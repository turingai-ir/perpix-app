import { type FC } from "react";
import { ArrowUpLeftIcon, CoinsIcon, SparklesIcon } from "@animateicons/react/lucide";

import ActivityBlock from "./activity-block";
import DaysRing from "./days-ring";
import type { useAccountWidget } from "./use-account-widget";
import {
  AccountBlock,
  AccountLabel,
  AccountUnit,
} from "./account-widget-parts";

import { usePricingFeature } from "@/features/pricing";
import { useWalletChargeDialog } from "@/features/wallet";
import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

const PREFIX = "pages.app.layout.accountWidget";
const PLAN_PREFIX = "pages.app.layout.sidebar.user.plan";

type PanelProps = {
  widget: ReturnType<typeof useAccountWidget>;
  onClose: () => void;
};

const formatDate = (iso: string | null | undefined) =>
  iso
    ? new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium" }).format(
        new Date(iso),
      )
    : "";

const AccountWidgetPanel: FC<PanelProps> = ({ widget, onClose }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const { openWalletCharge } = useWalletChargeDialog();
  const { openPricingFeature } = usePricingFeature();
  const { tiers, isFree, tone } = widget;
  const daysLeft = tiers?.daysLeft ?? null;
  const planName = tiers?.currentPlan?.display_name ?? tiers?.currentPlan?.name;

  const ctaLabel = (() => {
    if (!tiers || isFree) return t(`${PLAN_PREFIX}.subscribe`);
    if (tiers.isExpiring) return t(`${PLAN_PREFIX}.renew`);
    if (!tiers.nextPlan) return null;
    const name = tiers.nextPlan.display_name ?? tiers.nextPlan.name;
    return t(`${PLAN_PREFIX}.upgradeTo`, { plan: name });
  })();

  const needsCharge = widget.isZeroBalance || widget.isLowRunway;
  const runwayText = (() => {
    if (widget.isZeroBalance) return t(`${PREFIX}.zeroBalance`);
    if (widget.runwayDays === null) return null;
    if (widget.runwayDays < 1) return t(`${PREFIX}.runwayLessThanDay`);
    const days = widget.runwayDays.toLocaleString("fa-IR");
    const key = widget.isLowRunway ? "runwayLow" : "runway";
    return t(`${PREFIX}.${key}`, { days });
  })();

  const run = (action: () => void) => () => {
    onClose();
    action();
  };

  return (
    <div
      className="group/panel flex flex-col gap-3.5 *:animate-rise *:motion-reduce:animate-none [&>:nth-child(2)]:[animation-delay:70ms] [&>:nth-child(3)]:[animation-delay:140ms] [&>:nth-child(4)]:[animation-delay:210ms]"
      data-tone={tone}
    >
      <AccountBlock className="flex items-center gap-4">
        <DaysRing ratio={tiers?.remainingRatio ?? null} tone={tone} size={76}>
          {isFree || daysLeft === null ? (
            <SparklesIcon className="size-6" />
          ) : (
            <>
              <b>{daysLeft.toLocaleString("fa-IR")}</b>
              <small>{t(`${PREFIX}.daysShort`)}</small>
            </>
          )}
        </DaysRing>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <AccountLabel>{t(`${PREFIX}.plan`)}</AccountLabel>
          <strong className="truncate text-lg font-extrabold">
            {isFree ? t(`${PREFIX}.freePlan`) : planName}
          </strong>
          {!isFree && daysLeft !== null ? (
            <b className="text-sm font-extrabold text-night-foreground">
              {t(`${PREFIX}.daysLeft`, {
                days: daysLeft.toLocaleString("fa-IR"),
              })}
            </b>
          ) : null}
          {!isFree && tiers?.expiresAt ? (
            <span className="text-xs text-night-foreground/75">
              {t(`${PREFIX}.expiresOn`, { date: formatDate(tiers.expiresAt) })}
            </span>
          ) : null}
        </div>
      </AccountBlock>

      <AccountBlock className="flex items-center gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <AccountLabel>{t(`${PREFIX}.balance`)}</AccountLabel>
          <p className="flex items-baseline gap-1.5 tabular-nums">
            <CoinsIcon
              aria-hidden="true"
              className="size-5 self-center text-accent-gold"
            />
            <strong className="text-title-1 font-extrabold tracking-tight">
              {widget.balanceText ?? t(`${PREFIX}.balanceUnavailable`)}
            </strong>
            <AccountUnit>{t(`${PREFIX}.token`)}</AccountUnit>
          </p>
          {runwayText ? (
            <em
              className="text-xs font-bold text-accent-rose not-italic data-low:text-accent-gold"
              data-low={needsCharge || undefined}
            >
              {runwayText}
            </em>
          ) : null}
        </div>
        <Button variant="brand"
          type="button"
          size="lg"
          className="hover-capable:hover:brightness-110 flex-none rounded-full bg-night-foreground/12 px-4 text-sm font-extrabold text-night-foreground inset-shadow-highlight-lg data-primary:bg-linear-to-br data-primary:from-accent-orange data-primary:to-accent-gold data-primary:text-on-accent motion-reduce:transition-none"
          data-primary={needsCharge || undefined}
          onClick={run(() => openWalletCharge())}
        >
          {t(`${PREFIX}.charge`)}
        </Button>
      </AccountBlock>

      {widget.activity ? <ActivityBlock activity={widget.activity} /> : null}

      {ctaLabel ? (
        <Button variant="brand"
          type="button"
          size="lg"
          className="hover-capable:hover:brightness-110 h-12 w-full justify-between rounded-xl bg-linear-to-br from-accent-violet to-accent-pink px-4 text-sm font-extrabold text-night-foreground shadow-[inset_0_1px_color-mix(in_oklch,var(--night-foreground)_28%,transparent),0_8px_22px_rgb(143_107_242/35%)] group-data-[tone=expiring]/panel:from-accent-orange group-data-[tone=expiring]/panel:to-accent-gold group-data-[tone=expiring]/panel:text-on-accent motion-reduce:transition-none"
          onClick={run(() => openPricingFeature())}
        >
          <span>{ctaLabel}</span>
          <ArrowUpLeftIcon aria-hidden="true" className="size-4" />
        </Button>
      ) : null}
    </div>
  );
};

export default AccountWidgetPanel;
