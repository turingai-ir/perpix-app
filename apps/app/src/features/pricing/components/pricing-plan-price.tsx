import { type FC } from "react";

import { Badge } from "@perpix/ui/components/badge";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { PaymentAmount } from "@/features/payment";
import {
  SupportedCurrencyMap,
  type SchemaSupportedCurrency,
} from "@/shared/api";

type PricingPlanPriceProps = {
  currency?: SchemaSupportedCurrency;
  basePriceIrr: number;
  discountedPriceIrr: number;
  durationDays?: number;
};

const getDiscountPercent = (
  basePriceIrr: number,
  discountedPriceIrr: number,
): number | null => {
  if (
    !Number.isSafeInteger(basePriceIrr) ||
    !Number.isSafeInteger(discountedPriceIrr) ||
    basePriceIrr <= 0 ||
    discountedPriceIrr >= basePriceIrr
  ) {
    return null;
  }

  const discountHundredths =
    (BigInt(basePriceIrr) - BigInt(discountedPriceIrr)) * 100n;
  const base = BigInt(basePriceIrr);
  return discountHundredths % base === 0n
    ? Number(discountHundredths / base)
    : null;
};

const PricingPlanPrice: FC<PricingPlanPriceProps> = ({
  basePriceIrr,
  discountedPriceIrr,
  durationDays,
  currency = SupportedCurrencyMap.IRR,
}) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const discountPercent = getDiscountPercent(basePriceIrr, discountedPriceIrr);
  const hasDiscount = discountedPriceIrr < basePriceIrr;

  return (
    <div className="flex flex-col gap-2 rounded-control bg-muted/60 p-inset-sm">
      <div className="flex flex-wrap items-baseline gap-2">
        <strong className="text-title-1 font-bold whitespace-nowrap">
          <span className="sr-only">
            {t(
              hasDiscount
                ? "features.pricing.discountedPrice"
                : "features.pricing.currentPrice",
            )}
            :{" "}
          </span>
          <PaymentAmount amount={discountedPriceIrr} currency={currency} />
        </strong>
        {durationDays ? (
          <span className="text-footnote text-muted-foreground">
            {t("features.pricing.perDuration", {
              days: durationDays.toLocaleString("fa-IR"),
            })}
          </span>
        ) : null}
      </div>
      <span className="text-caption text-muted-foreground">
        {t("features.pricing.plusTax")}
      </span>
      {hasDiscount ? (
        <div className="flex flex-wrap items-center gap-2 text-body text-muted-foreground">
          <s className="whitespace-nowrap decoration-1">
            <span className="sr-only">
              {t("features.pricing.previousPrice")}:{" "}
            </span>
            <PaymentAmount amount={basePriceIrr} currency={currency} />
          </s>
          {discountPercent !== null ? (
            <Badge variant="success" size="sm">
              {t("features.pricing.discountPercent", {
                percent: discountPercent,
              })}
            </Badge>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

export default PricingPlanPrice;
