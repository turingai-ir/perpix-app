import { persianNumbersToEnglish } from "@/shared/utils/number";
import { formatTomanFromUsdmicro } from "./limits";

/**
 * Money in the API/developers section is stored and shown in micro-dollars
 * (1 USD = 1,000,000 usdmicro). Toman is only shown as a secondary hint where helpful.
 * Internal wallet tokens are intentionally never shown here to avoid confusion with LLM text tokens.
 */
export type IrrPerUsd = number | undefined;

export const USDMICRO_PER_USD = 1_000_000;

/** USD text from micro-dollars, keeping precision for sub-cent charges and fractional model prices. */
export function usdText(usdmicro: number): string {
  if (usdmicro === 0) return "$0";
  const value = usdmicro / USDMICRO_PER_USD;
  const isExactCent = Math.round(usdmicro / 10_000) * 10_000 === usdmicro;
  const maxDecimals = Math.abs(value) >= 0.01 && isExactCent ? 2 : 6;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: maxDecimals,
  }).format(value);
}

/** `null` when the rate is missing: the caller then shows USD without a Toman hint. */
export function tomanText(
  usdmicro: number,
  irrPerUsd: IrrPerUsd,
): string | null {
  return formatTomanFromUsdmicro(usdmicro, irrPerUsd);
}

/** A stored limit as the plain USD decimal its input shows; empty for no limit. */
export function limitToInput(usdmicro: number | null | undefined): string {
  if (!usdmicro) return "";
  const negative = usdmicro < 0 ? "-" : "";
  const abs = Math.abs(Math.trunc(usdmicro));
  const whole = Math.floor(abs / USDMICRO_PER_USD);
  const frac = String(abs % USDMICRO_PER_USD)
    .padStart(6, "0")
    .replace(/0+$/, "");
  return frac ? `${negative}${whole}.${frac}` : `${negative}${whole}`;
}

/** A typed USD limit in micro-dollars: `undefined` for no limit, `null` when the text is not a usable amount. */
export function inputToLimit(text: string): number | undefined | null {
  const cleaned = persianNumbersToEnglish(
    text.replaceAll("\u200c", "").replaceAll("\u200d", "").replace(/[\s$٬]/g, ""),
  );
  if (!cleaned) return undefined;
  // Treat Persian decimal separator "٫" as ".", and strip standard thousands commas.
  const withDot = cleaned.replace(/٫/g, ".");
  const plain = withDot.replace(/,(?=\d{3}(?:[,.]|$))/g, "");
  if (!/^\d+(?:\.\d{1,6})?$/.test(plain)) return null;
  const usdmicro = Math.round(Number(plain) * USDMICRO_PER_USD);
  return usdmicro > 0 && Number.isSafeInteger(usdmicro) ? usdmicro : null;
}
