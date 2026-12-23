import { persianNumbersToEnglish } from "@/shared/utils/number";
import { formatTomanFromUsdmicro } from "./limits";

/**
 * Money is stored in micro-dollars and shown in Toman at today's rate. Without a rate everything falls back to
 * dollars, so amounts stay readable and limits stay editable.
 */
export type IrrPerUsd = number | undefined;

const hasRate = (irrPerUsd: IrrPerUsd): irrPerUsd is number =>
  Boolean(irrPerUsd && irrPerUsd > 0);

/** `null` when the rate is missing: the caller then shows dollars. */
export function tomanText(
  usdmicro: number,
  irrPerUsd: IrrPerUsd,
): string | null {
  return formatTomanFromUsdmicro(usdmicro, irrPerUsd);
}

export function dollarText(usdmicro: number): string {
  const dollars = usdmicro / 1_000_000;
  if (dollars > 0 && dollars < 0.01) return "< $0.01";
  return `$${Number(dollars.toFixed(2))}`;
}

/** A stored limit as the plain number its input shows; empty for no limit. */
export function limitToInput(
  usdmicro: number | null | undefined,
  irrPerUsd: IrrPerUsd,
): string {
  if (!usdmicro) return "";
  if (!hasRate(irrPerUsd)) return String(usdmicro / 1_000_000);
  return String(Math.round((usdmicro * irrPerUsd) / 10_000_000));
}

/** A typed limit in micro-dollars: `undefined` for no limit, `null` when the text is not a usable amount. */
export function inputToLimit(
  text: string,
  irrPerUsd: IrrPerUsd,
): number | undefined | null {
  const plain = persianNumbersToEnglish(
    text.replace(/[\s,٬\u200c\u200d]/g, ""),
  );
  if (!plain) return undefined;
  const pattern = hasRate(irrPerUsd) ? /^\d+$/ : /^\d+(\.\d+)?$/;
  if (!pattern.test(plain)) return null;
  const usdmicro = Math.round(
    hasRate(irrPerUsd)
      ? (Number(plain) * 10_000_000) / irrPerUsd
      : Number(plain) * 1_000_000,
  );
  return usdmicro > 0 && Number.isSafeInteger(usdmicro) ? usdmicro : null;
}
