import { useMemo, type FC } from "react";
import { CoinsIcon } from "@animateicons/react/lucide";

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

  const inlineLabel = useMemo(() => {
    if (isLoading || isEstimating) return "…";
    if (hasEstimatedCost) {
      return t("pages.generation.modelTokenPrice.compactSingle", {
        amount: formatTokenAmount(estimatedCostUsdmicro),
      });
    }
    if (!priceRange) return null;
    if (priceRange.min === priceRange.max) {
      return t("pages.generation.modelTokenPrice.compactSingle", {
        amount: formatTokenAmount(priceRange.min),
      });
    }
    return t("pages.generation.modelTokenPrice.compactRange", {
      min: formatTokenAmount(priceRange.min),
      max: formatTokenAmount(priceRange.max),
    });
  }, [
    estimatedCostUsdmicro,
    hasEstimatedCost,
    isEstimating,
    isLoading,
    priceRange,
    t,
  ]);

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
            size="sm"
            data-price-trigger
            aria-label={t("pages.generation.modelTokenPrice.ariaLabel")}
            className="h-touch gap-1.5 px-2.5 text-caption font-medium whitespace-nowrap tabular-nums"
          />
        }
      >
        <CoinsIcon className="size-4 shrink-0" aria-hidden="true" />
        {inlineLabel ? <span>{inlineLabel}</span> : null}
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
