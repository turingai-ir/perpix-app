import type { FC } from "react";

import type { SchemaLlmPublicModelResponse } from "@/shared/api";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useMoney } from "../../hooks/use-money";

/** What a million text tokens cost: wallet tokens first, with approximate Toman in the background. */
export const ModelPrices: FC<{
  pricing: SchemaLlmPublicModelResponse["customer_pricing"];
}> = ({ pricing }) => {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const money = useMoney();
  const rates = [
    ["input", pricing.input],
    ["output", pricing.output],
    ["cacheRead", pricing.cache_read],
    ["cacheCreate", pricing.cache_creation],
  ] as const;

  return (
    <dl className="flex flex-col divide-y divide-border/60">
      {rates.map(([label, rate]) => {
        if (rate == null) return null;
        const toman = money.formatSecondary(rate);
        return (
          <div
            key={label}
            className="flex items-center justify-between gap-3 py-2"
          >
            <dt className="text-footnote text-muted-foreground">
              {t(`pages.developers.models.${label}`)}
            </dt>
            <dd className="flex flex-col items-end tabular-nums">
              <span className="text-subhead font-semibold">
                {money.formatPrimary(rate)}
              </span>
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
