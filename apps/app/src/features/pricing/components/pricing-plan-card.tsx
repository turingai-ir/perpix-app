import { type FC, type ReactNode } from "react";
import { GiftIcon } from "@animateicons/react/lucide";

import { useAppTranslate } from "@/shared/hooks";
import { type SchemaSubscriptionPlanResponse } from "@/shared/api";
import { APP_I18_KEYS } from "@/shared/i18n";
import { AREA_HUES } from "@/shared/lib/area-hues";
import { formatTokenAmount } from "@/shared/utils";
import PricingPlanPrice from "./pricing-plan-price";
import { PricingPlanStudio } from "./pricing-plan-studio";
import { TokenWorth } from "./token-worth";
import { Badge } from "@perpix/ui/components/badge";
import { Card } from "@perpix/ui/components/card";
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

const LIST_ITEM_CLASS =
  "flex items-start gap-2 text-body leading-relaxed [&_svg]:mt-1 [&_svg]:size-4 [&_svg]:flex-none";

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
    <Card
      render={<article />}
      hue={plan.kind === "caption" ? AREA_HUES.studio : AREA_HUES.image}
      selected={plan.is_recommended}
      padding="lg"
      className="w-full data-locked:opacity-75"
      data-recommended={plan.is_recommended || undefined}
      data-current={isCurrent || undefined}
      data-locked={isLocked || undefined}
    >
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="m-0 me-auto text-title-3 font-bold">
          {plan.display_name ?? plan.name}
        </h3>
        {plan.is_recommended ? (
          <Badge variant="tinted">
            {t("features.pricing.recommended")}
          </Badge>
        ) : null}
        {isCurrent ? (
          <Badge variant="info">
            {t("features.pricing.currentPlan")}
            {daysLeft !== null
              ? ` · ${t("features.pricing.daysLeft", { days: daysLeft.toLocaleString("fa-IR") })}`
              : ""}
          </Badge>
        ) : null}
      </div>

      {level ? (
        <small className="-mt-2 text-footnote font-semibold text-muted-foreground">
          {t("features.pricing.level", {
            level: level.position.toLocaleString("fa-IR"),
            total: level.total.toLocaleString("fa-IR"),
          })}
        </small>
      ) : null}

      {plan.description ? (
        <p className="m-0 text-body leading-relaxed text-muted-foreground">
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
        <p className="m-0 text-body text-muted-foreground">
          {t("features.pricing.priceUnavailable")}
        </p>
      )}

      {highlights.length > 0 ? (
        <ul className="m-0 flex list-none flex-col gap-2 border-y border-foreground/8 p-0 py-4">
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

      <div className="mt-auto pt-2">{children}</div>
    </Card>
  );
};

export default PricingPlanCard;
