import { jotaiStore } from "@/shared/lib/jotai-store";
import { globalAtom } from "@/shared/state";
import { persianNumbersToEnglish } from "@/shared/utils/number";
import { formatTomanFromUsdmicro } from "./limits";

/**
 * Money is stored in micro-dollars (1 wallet token = 1,000 usdmicro) and shown primarily
 * in wallet tokens, with an approximate Toman equivalent at today's rate. Dollars are never shown.
 */
export type IrrPerUsd = number | undefined;

export const USDMICRO_PER_TOKEN = 1_000;

/** Localized token count from micro-dollars (1 token = 1,000 usdmicro). */
export function tokenText(usdmicro: number): string {
  const language = jotaiStore.get(globalAtom).language;
  const formatter = Intl.NumberFormat(language, { maximumFractionDigits: 0 });
  if (usdmicro === 0) return formatter.format(0);
  if (usdmicro > 0 && usdmicro < USDMICRO_PER_TOKEN) {
    return `< ${formatter.format(1)}`;
  }
  return formatter.format(Math.round(usdmicro / USDMICRO_PER_TOKEN));
}

/** `null` when the rate is missing: the caller then shows tokens without a Toman hint. */
export function tomanText(
  usdmicro: number,
  irrPerUsd: IrrPerUsd,
): string | null {
  return formatTomanFromUsdmicro(usdmicro, irrPerUsd);
}

/** A stored limit as the plain token number its input shows; empty for no limit. */
export function limitToInput(usdmicro: number | null | undefined): string {
  if (!usdmicro) return "";
  return String(Math.round(usdmicro / USDMICRO_PER_TOKEN));
}

/** A typed token limit in micro-dollars: `undefined` for no limit, `null` when the text is not a usable amount. */
export function inputToLimit(text: string): number | undefined | null {
  const plain = persianNumbersToEnglish(
    text.replace(/[\s,٬\u200c\u200d]/g, ""),
  );
  if (!plain) return undefined;
  if (!/^\d+$/.test(plain)) return null;
  const usdmicro = Number(plain) * USDMICRO_PER_TOKEN;
  return usdmicro > 0 && Number.isSafeInteger(usdmicro) ? usdmicro : null;
}
