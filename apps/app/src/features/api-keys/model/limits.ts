import { parseTokenAmount } from "@/shared/utils/number";
import { jotaiStore } from "@/shared/lib/jotai-store";
import { globalAtom } from "@/shared/state";

/**
 * A spend limit as typed, in wallet tokens (Persian digits, spaces and separators allowed).
 * Empty means "no limit" (`undefined`); `null` means the text is not a usable amount.
 */
export function parseLimit(text: string): number | undefined | null {
  const trimmed = text.replace(/[\s,٬\u200c\u200d]/g, "");
  if (!trimmed) return undefined;
  const usdmicro = parseTokenAmount(trimmed);
  return usdmicro !== null && usdmicro > 0 ? usdmicro : null;
}

/** True when both limits are set and daily exceeds monthly. */
export function isDailyAboveMonthly(
  daily: number | undefined | null,
  monthly: number | undefined | null,
): boolean {
  return (
    typeof daily === "number" &&
    typeof monthly === "number" &&
    daily > monthly
  );
}

/**
 * Formats micro-dollars as PerPix wallet tokens without hiding small non-zero LLM calls as "0".
 */
export function formatApiTokenAmount(
  amountUsdmicro: number | null | undefined,
  options?: { maxDecimals?: number },
): string {
  if (amountUsdmicro === null || amountUsdmicro === undefined) return "—";
  const language = jotaiStore.get(globalAtom).language;
  const formatter = Intl.NumberFormat(language, {
    maximumFractionDigits: options?.maxDecimals ?? 0,
  });
  if (amountUsdmicro === 0) return formatter.format(0);
  if (amountUsdmicro > 0 && amountUsdmicro < 1000) {
    if ((options?.maxDecimals ?? 0) > 0) {
      return formatter.format(amountUsdmicro / 1000);
    }
    return `< ${formatter.format(1)}`;
  }
  const decimals = options?.maxDecimals ?? 0;
  return Intl.NumberFormat(language, {
    maximumFractionDigits: decimals,
  }).format(amountUsdmicro / 1000);
}

/** Formats per-1M-token rate stored in micro-dollars as USD-equivalent token credits or `$x.xx`. */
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
