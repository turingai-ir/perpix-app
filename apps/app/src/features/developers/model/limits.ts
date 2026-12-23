import { jotaiStore } from "@/shared/lib/jotai-store";
import { globalAtom } from "@/shared/state";

/** True when both limits are set and daily exceeds monthly. */
export function isDailyAboveMonthly(
  daily: number | undefined | null,
  monthly: number | undefined | null,
): boolean {
  return (
    typeof daily === "number" && typeof monthly === "number" && daily > monthly
  );
}

/** A per-1M-token rate in dollars. */
export function formatRatePerMillion(rateUsdmicro: number): string {
  const dollars = rateUsdmicro / 1_000_000;
  return `$${dollars.toFixed(dollars < 1 ? 3 : 2)}`;
}

/** Converts micro-dollars to localized Toman using `irrPerUsd` (1 Toman = 10 IRR). */
export function formatTomanFromUsdmicro(
  usdmicro: number | null | undefined,
  irrPerUsd: number | undefined,
): string | null {
  if (
    usdmicro === null ||
    usdmicro === undefined ||
    !irrPerUsd ||
    irrPerUsd <= 0
  ) {
    return null;
  }
  const toman = (usdmicro * irrPerUsd) / 10_000_000;
  const language = jotaiStore.get(globalAtom).language;
  if (toman === 0) return Intl.NumberFormat(language).format(0);
  if (toman > 0 && toman < 1) {
    return `< ${Intl.NumberFormat(language).format(1)}`;
  }
  return Intl.NumberFormat(language, { maximumFractionDigits: 0 }).format(
    Math.round(toman),
  );
}
