/**
 * Backend application code for "existing wallet debt blocks a new
 * generation" (ai_gateway AI_GATEWAY_INSUFFICIENT_BALANCE).
 */
export const INSUFFICIENT_BALANCE_ERROR_CODE = 1802;

/**
 * Backend reservations require enough free balance before starting an image/video generation.
 * This client check catches wallets already in negative balance before submitting.
 */
export function isWalletInDebt(balanceUsdmicro: number | undefined) {
  return typeof balanceUsdmicro === "number" && balanceUsdmicro < 0;
}
