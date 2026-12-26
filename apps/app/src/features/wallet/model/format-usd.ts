/** Formats micro-USD credit (`1 USD = 1_000_000`) cleanly for wallet top-up summaries. */
export function formatUsdEquivalent(usdmicro: number): string {
  const usd = usdmicro / 1_000_000;
  const maxDecimals = usdmicro % 10_000 === 0 ? 2 : 3;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: maxDecimals,
  }).format(usd);
}
