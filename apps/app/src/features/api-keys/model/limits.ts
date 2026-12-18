import { parseTokenAmount } from "@/shared/utils/number";

/**
 * A spend limit as typed, in wallet tokens (Persian digits allowed).
 * Empty means "no limit" (`undefined`); `null` means the text is not a usable amount.
 */
export function parseLimit(text: string): number | undefined | null {
  const trimmed = text.trim().replace(/[,٬]/g, "");
  if (!trimmed) return undefined;
  const usdmicro = parseTokenAmount(trimmed);
  return usdmicro !== null && usdmicro > 0 ? usdmicro : null;
}
