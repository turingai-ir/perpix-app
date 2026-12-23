import { useAppTranslate } from "@/shared/hooks";
import { APP_I18_KEYS } from "@/shared/i18n";
import { tokenText, tomanText } from "../model/money";
import { useExchangeRate } from "./use-exchange-rate";

/** How this section writes money: wallet tokens first, with approximate Toman as secondary text. Never dollars. */
export function useMoney() {
  const { t } = useAppTranslate(APP_I18_KEYS.RESOURCES.MAIN);
  const rate = useExchangeRate();
  const irrPerUsd = rate.data?.irr_per_usd;

  const formatPrimary = (usdmicro: number | null | undefined): string => {
    if (usdmicro === null || usdmicro === undefined) return "—";
    return t("pages.developers.money.tokens", {
      amount: tokenText(usdmicro),
    });
  };

  const formatSecondary = (
    usdmicro: number | null | undefined,
  ): string | null => {
    if (usdmicro === null || usdmicro === undefined) return null;
    const toman = tomanText(usdmicro, irrPerUsd);
    if (toman === null) return null;
    if (usdmicro === 0)
      return t("pages.developers.money.exact", { amount: toman });
    return t("pages.developers.pricing.tomanApprox", { amount: toman });
  };

  return {
    irrPerUsd,
    isPending: false,
    unit: t("common.token"),
    tomanUnit: t("pages.developers.money.toman"),
    formatPrimary,
    formatSecondary,
    format: (usdmicro: number | null | undefined): string => {
      const primary = formatPrimary(usdmicro);
      const secondary = formatSecondary(usdmicro);
      return secondary ? `${primary} (${secondary})` : primary;
    },
  };
}
