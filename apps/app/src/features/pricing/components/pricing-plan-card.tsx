import { type FC, type ReactNode } from "react";
import { GiftIcon, SparklesIcon } from "@animateicons/react/lucide";

import { useAppTranslate } from "@/shared/hooks";
import { type SchemaSubscriptionPlanResponse } from "@/shared/api";
import { APP_I18_KEYS } from "@/shared/i18n";
import { formatTokenAmount } from "@/shared/utils";
import PricingPlanPrice from "./pricing-plan-price";
import { PricingPlanStudio } from "./pricing-plan-studio";
import { TokenWorth } from "./token-worth";
import { Badge } from "@perpix/ui/components/badge";
import { cn } from "@/shared/lib/utils";

type PricingPlanCardProps = {
  plan: SchemaSubscriptionPlanResponse;
  isCurrent: boolean;
  hasPrice: boolean;
  /** Position on the price ladder (1-based) and ladder size. */
  level?: { position: number; total: number };
  daysLeft?: number | null;
  isLocked?: boolean;
  children: ReactNode;
};

const CARD_CLASS = [
  "group/plan relative isolate flex w-full flex-col gap-4 overflow-hidden rounded-panel border border-border bg-card/85 p-5 text-foreground",
  "bg-[radial-gradient(110%_70%_at_100%_0%,color-mix(in_srgb,var(--primary)_10%,transparent),transparent_60%)]",
  "inset-shadow-highlight shadow-overlay transition-[transform,border-color] duration-200 ease-out-quint",
  "hover-capable:hover:-translate-y-0.5 hover-capable:hover:border-primary/45",
  "data-recommended:border-primary/55 data-recommended:bg-foreground/6 data-recommended:bg-[radial-gradient(120%_80%_at_100%_0%,color-mix(in_srgb,var(--accent-pink)_22%,transparent),transparent_62%)] data-recommended:shadow-[inset_0_1px_color-mix(in_oklch,var(--night-foreground)_14%,transparent),0_0_0_1px_color-mix(in_srgb,var(--primary)_25%,transparent),0_22px_56px_color-mix(in_srgb,var(--accent-violet)_28%,transparent)]",
  "data-current:border-accent-sky data-current:bg-foreground/7 data-current:bg-[radial-gradient(120%_80%_at_100%_0%,color-mix(in_srgb,var(--accent-sky)_20%,transparent),transparent_62%)] data-current:shadow-[inset_0_1px_color-mix(in_oklch,var(--night-foreground)_14%,transparent),0_0_0_1px_color-mix(in_srgb,var(--accent-sky)_45%,transparent),0_22px_56px_color-mix(in_srgb,var(--accent-blue)_30%,transparent)]",
  "data-locked:opacity-75 data-locked:shadow-none data-locked:hover:translate-y-0",
  "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
].join(" ");

const LIST_ITEM_CLASS =
  "flex items-start gap-2.5 text-sm leading-relaxed [&_svg]:mt-1 [&_svg]:size-4 [&_svg]:flex-none";

const PricingPlanCard: FC<PricingPlanCardProps> = ({
  plan,
  isCurrent,
  hasPrice,
  level,
  daysLeft = null,
  isLocked = false,
  children,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const gift = plan.balance_gift_amount_usdmicro;
  const hasDuration = Number.isFinite(plan.duration_days);
  const highlights = [
    gift
      ? {
          key: "gift",
          Icon: GiftIcon,
          text: t("features.pricing.giftBalance", {
            amount: formatTokenAmount(gift),
          }),
        }
      : null,
  ].filter((item) => item !== null);

  return (
    <article
      className={CARD_CLASS}
      data-recommended={plan.is_recommended || undefined}
      data-current={isCurrent || undefined}
      data-locked={isLocked || undefined}
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="m-0 me-auto text-xl font-extrabold tracking-tight">
          {plan.display_name ?? plan.name}
        </h3>
        {plan.is_recommended ? (
          <Badge className="h-auto border-0 bg-linear-120 from-accent-violet to-accent-pink px-2.5 py-1 font-bold text-night-foreground">
            <SparklesIcon aria-hidden="true" />
            {t("features.pricing.recommended")}
          </Badge>
        ) : null}
        {isCurrent ? (
          <Badge className="h-auto border-0 bg-accent-sky px-2.5 py-1 font-bold text-on-accent">
            {t("features.pricing.currentPlan")}
            {daysLeft !== null
              ? ` · ${t("features.pricing.daysLeft", { days: daysLeft.toLocaleString("fa-IR") })}`
              : ""}
          </Badge>
        ) : null}
      </div>

      {level ? (
        <small className="-mt-1.5 text-xs font-semibold text-muted-foreground">
          {t("features.pricing.level", {
            level: level.position.toLocaleString("fa-IR"),
            total: level.total.toLocaleString("fa-IR"),
          })}
        </small>
      ) : null}

      {plan.description ? (
        <p className="m-0 text-sm leading-loose text-muted-foreground">
          {plan.description}
        </p>
      ) : null}

      {hasPrice ? (
        <PricingPlanPrice
          currency={plan.currency}
          basePriceIrr={plan.base_price_irr as number}
          discountedPriceIrr={plan.discounted_price_irr as number}
          durationDays={hasDuration ? plan.duration_days : undefined}
        />
      ) : (
        <p className="m-0 text-sm text-muted-foreground">
          {t("features.pricing.priceUnavailable")}
        </p>
      )}

      {highlights.length > 0 ? (
        <ul className="m-0 flex list-none flex-col gap-2 border-y border-foreground/8 p-0 py-3.5">
          {highlights.map(({ key, Icon, text }) => (
            <li
              key={key}
              className={cn(
                LIST_ITEM_CLASS,
                "font-semibold text-foreground/90 [&_svg]:text-primary",
              )}
            >
              <Icon aria-hidden="true" />
              {text}
            </li>
          ))}
        </ul>
      ) : null}

      {gift ? (
        <TokenWorth
          usdmicro={gift}
          allowedModelNames={plan.allowed_models as readonly string[]}
        />
      ) : null}

      <PricingPlanStudio plan={plan} />

      <div className="mt-auto pt-1.5">{children}</div>
    </article>
  );
};

export default PricingPlanCard;
