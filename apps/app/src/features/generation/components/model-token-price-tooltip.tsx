import { useMemo, type FC } from "react";
import { DollarSignIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@perpix/ui/components/popover";
import { useAppTranslate } from "@/shared/hooks";
import {
  getTierPriceUsdmicroRange,
  normalizePricingTiers,
} from "@/features/generation/model/model-pricing";
import { formatTokenAmount } from "@/shared/utils";

export const ModelTokenPriceTooltip: FC<{
  estimatedCostUsdmicro?: number | null;
  isEstimating?: boolean;
  isLoading?: boolean;
  pricingTiers?: unknown;
}> = ({ estimatedCostUsdmicro, isEstimating, isLoading, pricingTiers }) => {
  const { t } = useAppTranslate();
  const normalizedPricingTiers = useMemo(
    () => normalizePricingTiers(pricingTiers),
    [pricingTiers],
  );
  const priceRange = useMemo(
    () => getTierPriceUsdmicroRange(normalizedPricingTiers),
    [normalizedPricingTiers],
  );

  const hasEstimatedCost =
    typeof estimatedCostUsdmicro === "number" &&
    Number.isFinite(estimatedCostUsdmicro) &&
    estimatedCostUsdmicro >= 0;

  const tooltipText = useMemo(() => {
    if (isLoading) {
      return t("pages.generation.modelTokenPrice.loading");
    }

    if (hasEstimatedCost) {
      return t("pages.generation.modelTokenPrice.estimated", {
        amount: formatTokenAmount(estimatedCostUsdmicro),
      });
    }

    if (isEstimating) {
      return t("pages.generation.modelTokenPrice.estimating");
    }

    if (!priceRange) {
      return t("pages.generation.modelTokenPrice.empty");
    }

    return t("pages.generation.modelTokenPrice.range", {
      max: formatTokenAmount(priceRange.max),
      min: formatTokenAmount(priceRange.min),
    });
  }, [
    estimatedCostUsdmicro,
    hasEstimatedCost,
    isEstimating,
    isLoading,
    priceRange,
    t,
  ]);

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={t("pages.generation.modelTokenPrice.ariaLabel")}
          />
        }
      >
        <DollarSignIcon className="h-4 w-4" />
      </PopoverTrigger>
      <PopoverContent
        side="top"
        className="w-fit max-w-64 px-3 py-1.5 text-center text-xs leading-6"
      >
        {tooltipText}
      </PopoverContent>
    </Popover>
  );
};
