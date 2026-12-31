import { useAppTranslate } from "@/shared/hooks";
import { formatTokenAmount } from "@/shared/utils";
import { getTierPriceUsdmicroRange } from "../../model/model-pricing";

/** Words for what a model costs, from its cheapest to its dearest settings. */
export function usePriceLabel() {
  const { t } = useAppTranslate();
  return (min: unknown, max: unknown): string | undefined => {
    const range = getTierPriceUsdmicroRange([
      { price_usdmicro: min },
      { price_usdmicro: max },
    ]);
    if (!range) return undefined;
    if (range.min === range.max) {
      return t("pages.generation.modelTokenPrice.compactSingle", {
        amount: formatTokenAmount(range.min),
      });
    }
    return t("pages.generation.modelTokenPrice.compactRange", {
      min: formatTokenAmount(range.min),
      max: formatTokenAmount(range.max),
    });
  };
}
