import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { dollarText, tomanText } from "../model/money";
import { useExchangeRate } from "./use-exchange-rate";

/** How this section writes money: approximate Toman, or dollars while there is no exchange rate. */
export function useMoney() {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const rate = useExchangeRate();
  const irrPerUsd = rate.data?.irr_per_usd;

  return {
    irrPerUsd,
    /** Limits must not be edited before this: their unit depends on the rate. */
    isPending: rate.isPending,
    unit: irrPerUsd
      ? t("pages.developers.money.toman")
      : t("pages.developers.money.dollar"),
    format: (usdmicro: number | null | undefined): string => {
      // Wait for the first answer only; while a failed rate is retried, dollars are better than nothing.
      if (rate.isPending && rate.failureCount === 0) return "…";
      if (usdmicro === null || usdmicro === undefined) return "—";
      const toman = tomanText(usdmicro, irrPerUsd);
      if (toman === null) return dollarText(usdmicro);
      if (usdmicro === 0)
        return t("pages.developers.money.exact", { amount: toman });
      return t("pages.developers.pricing.tomanApprox", { amount: toman });
    },
  };
}
