import type { FC } from "react";

import type { SchemaLlmPublicModelResponse } from "@/shared/api";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useMoney } from "../../hooks/use-money";

/** What a million text tokens cost: wallet tokens first, with approximate Toman in the background. */
export const ModelPrices: FC<{
  pricing: SchemaLlmPublicModelResponse["customer_pricing"];
  officialPricing?: SchemaLlmPublicModelResponse["official_pricing"];
}> = ({ pricing, officialPricing }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const money = useMoney();
  const rates = [
    ["input", pricing.input, officialPricing?.input],
    ["output", pricing.output, officialPricing?.output],
    ["cacheRead", pricing.cache_read, officialPricing?.cache_read],
    ["cacheCreate", pricing.cache_creation, officialPricing?.cache_creation],
  ] as const;

  return (
    <dl className="flex flex-col divide-y divide-border/60">
      {rates.map(([label, rate, officialRate]) => {
        if (rate == null) return null;
        const toman = money.formatSecondary(rate);
        const showOfficial = officialRate != null && officialRate > rate;
        const officialPrimary = showOfficial
          ? money.formatPrimary(officialRate)
          : null;
        return (
          <div
            key={label}
            className="flex items-center justify-between gap-3 py-2"
          >
            <dt className="text-footnote text-muted-foreground">
              {t(`pages.developers.models.${label}`)}
            </dt>
            <dd className="flex flex-col items-end tabular-nums">
              <div className="flex flex-wrap items-baseline justify-end gap-2">
                {officialPrimary && (
                  <bdi
                    dir="ltr"
                    className="text-caption text-muted-foreground line-through"
                  >
                    <span className="sr-only">
                      {t("pages.developers.models.officialPrice", {
                        price: officialPrimary,
                      })}
                    </span>
                    <span aria-hidden="true">{officialPrimary}</span>
                  </bdi>
                )}
                <bdi dir="ltr" className="text-subhead font-semibold">
                  {money.formatPrimary(rate)}
                </bdi>
              </div>
              {toman && (
                <span className="text-caption text-muted-foreground">
                  {toman}
                </span>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
};
