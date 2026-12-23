import type { FC } from "react";

import type { SchemaLlmPublicModelResponse } from "@/shared/api";
import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { useMoney } from "../../hooks/use-money";
import { formatRatePerMillion } from "../../model/limits";

/** What a million tokens cost: Toman first, with the dollar price it is worked out from. */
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
      {rates.map(
        ([label, rate]) =>
          rate != null && (
            <div
              key={label}
              className="flex items-center justify-between gap-3 py-2"
            >
              <dt className="text-footnote text-muted-foreground">
                {t(`pages.developers.models.${label}`)}
              </dt>
              <dd className="flex items-center gap-2 tabular-nums">
                <span className="text-subhead font-semibold">
                  {money.format(rate)}
                </span>
                {money.irrPerUsd && (
                  <bdi className="text-caption text-muted-foreground">
                    {formatRatePerMillion(rate)}
                  </bdi>
                )}
              </dd>
            </div>
          ),
      )}
    </dl>
  );
};
