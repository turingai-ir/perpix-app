import { useState, type FC } from "react";
import {
  ChevronDownIcon,
  CoinsIcon,
  CrownIcon,
  SparklesIcon,
} from "@animateicons/react/lucide";

import DaysRing from "./days-ring";
import AccountWidgetPanel from "./account-widget-panel";
import { useAccountWidget } from "./use-account-widget";
import { AccountLabel, AccountUnit } from "./account-widget-parts";

import { Skeleton } from "@perpix/ui/components/skeleton";
import {
  pulseChildIcons,
  triggerChildIcons,
} from "@perpix/ui/lib/icon-animation";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@perpix/ui/components/popover";
import { useAppTranslate, useViewportBreakpoint } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";

const PREFIX = "pages.app.layout.accountWidget";

/* The header is a size container: it shrinks when the sidebar is open. */
const SLOT_CLASS = "relative z-1 ms-auto flex @max-[819px]:hidden";

const SEGMENT_CLASS =
  "flex flex-col items-start gap-0.5 leading-snug tabular-nums [&_strong]:inline-flex [&_strong]:items-center [&_strong]:gap-1.5 [&_strong]:text-headline [&_strong]:font-extrabold [&_strong]:tracking-tight [&_strong]:whitespace-nowrap [&+&]:border-s [&+&]:border-night-foreground/12 [&+&]:ps-4";

const TRIGGER_CLASS = [
  "glass group/trigger inline-flex min-h-11 cursor-pointer items-center gap-3 rounded-full border border-glass-edge-light bg-foreground/6 py-1.5 ps-1.5 pe-4 text-night-foreground/95",
  "[--glow:color-mix(in_srgb,var(--primary)_28%,transparent)] data-[tone=expiring]:[--glow:color-mix(in_srgb,var(--warning)_30%,transparent)] data-[tone=free]:[--glow:color-mix(in_srgb,var(--accent-sky)_22%,transparent)]",
  "inset-shadow-highlight shadow-[0_8px_24px_color-mix(in_oklch,var(--shadow-ink)_22%,transparent),0_0_22px_-6px_var(--glow)]",
  "transition-[scale,background-color,border-color,box-shadow] duration-(--duration-press) ease-(--ease-spring) active:scale-[0.97]",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-violet",
  "data-popup-open:border-accent-violet/45 data-popup-open:bg-foreground/10 hover-capable:hover:border-accent-violet/40 hover-capable:hover:bg-foreground/10",
  "motion-reduce:transition-none motion-reduce:active:scale-100",
].join(" ");

/**
 * Phones never have room for the widget, so skip mounting it there and avoid
 * its requests. Between md and the 820px header threshold CSS hides it.
 */
const AccountWidget: FC = () => {
  const { md } = useViewportBreakpoint();
  return md ? <AccountWidgetContent /> : null;
};

const AccountWidgetContent: FC = () => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const [open, setOpen] = useState(false);
  const widget = useAccountWidget();

  if (widget.isLoading) {
    return (
      <div className={SLOT_CLASS}>
        <Skeleton className="h-11 w-38 rounded-full" aria-hidden="true" />
      </div>
    );
  }

  const { tiers, isFree, activity } = widget;
  const planName = isFree
    ? t(`${PREFIX}.freePlan`)
    : (tiers?.currentPlan?.display_name ?? tiers?.currentPlan?.name ?? "");
  const balance = widget.balanceText ?? t(`${PREFIX}.balanceUnavailable`);
  const daysLeft = tiers?.daysLeft ?? null;
  const planValue =
    isFree || daysLeft === null
      ? t(`${PREFIX}.freeShort`)
      : t(`${PREFIX}.daysUnit`, { days: daysLeft.toLocaleString("fa-IR") });

  return (
    <div className={SLOT_CLASS}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          className={TRIGGER_CLASS}
          data-tone={widget.tone}
          data-empty={widget.isZeroBalance || undefined}
          data-low={widget.isLowRunway || undefined}
          aria-label={t(`${PREFIX}.triggerLabel`, { balance, plan: planName })}
          onMouseEnter={(e) => triggerChildIcons(e.currentTarget, true)}
          onMouseLeave={(e) => triggerChildIcons(e.currentTarget, false)}
          onPointerDown={(e) => pulseChildIcons(e.currentTarget)}
        >
          <DaysRing
            ratio={tiers?.remainingRatio ?? null}
            tone={widget.tone}
            size={36}
          >
            {isFree ? (
              <SparklesIcon className="size-4" />
            ) : (
              <CrownIcon className="size-4" />
            )}
          </DaysRing>
          <span className="flex items-center gap-4">
            <span className={SEGMENT_CLASS} data-segment="plan">
              <AccountLabel>{t(`${PREFIX}.plan`)}</AccountLabel>
              <strong>{planValue}</strong>
            </span>
            <span className={SEGMENT_CLASS} data-segment="balance">
              <AccountLabel>{t(`${PREFIX}.balance`)}</AccountLabel>
              <strong className="group-data-[empty]/trigger:text-accent-rose group-data-[low]/trigger:text-accent-gold">
                <CoinsIcon
                  aria-hidden="true"
                  className="size-4 text-accent-gold group-data-[empty]/trigger:text-accent-rose group-data-[low]/trigger:text-accent-gold"
                />
                {balance}
                <AccountUnit>{t(`${PREFIX}.token`)}</AccountUnit>
              </strong>
            </span>
            {activity ? (
              <span
                className={`${SEGMENT_CLASS} hidden @[1100px]:flex`}
                data-segment="today"
              >
                <AccountLabel>{t(`${PREFIX}.today`)}</AccountLabel>
                <strong>
                  {t(`${PREFIX}.creations`, {
                    count: activity.todayCount.toLocaleString("fa-IR"),
                  })}
                </strong>
              </span>
            ) : null}
          </span>
          <ChevronDownIcon
            className="size-4 flex-none text-night-foreground/65 transition-[rotate] duration-200 ease-out-quint group-data-popup-open/trigger:rotate-180 motion-reduce:transition-none"
            aria-hidden="true"
          />
        </PopoverTrigger>
        <PopoverContent
          align="center"
          sideOffset={10}
          collisionPadding={12}
          className="w-84 max-w-[calc(100vw-1.5rem)] gap-0 rounded-3xl border border-night-foreground/14 bg-[radial-gradient(120%_70%_at_100%_0%,rgb(143_107_242/28%),transparent_62%),rgb(24_20_38/82%)] p-4 text-night-foreground/95 shadow-modal ring-0 inset-shadow-highlight backdrop-blur-xl backdrop-saturate-150"
          aria-label={t(`${PREFIX}.label`)}
        >
          <AccountWidgetPanel widget={widget} onClose={() => setOpen(false)} />
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default AccountWidget;
