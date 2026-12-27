/**
 * Backend application code for "existing wallet debt blocks a new
 * generation" (ai_gateway AI_GATEWAY_INSUFFICIENT_BALANCE).
 */
export const INSUFFICIENT_BALANCE_ERROR_CODE = 1802;

/**
 * What the backend holds per estimated cost (RESERVATION_MULTIPLIER in
 * ai_gateway/domain/admission.py). Only used while a server does not send
 * `reserved_cost_usdmicro` with its estimate yet.
 */
const FALLBACK_RESERVATION_MULTIPLIER = 1.5;
const USDMICRO_PER_TOKEN = 1000;

const isAmount = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;

/** The free balance a generation needs to start; also the most it can cost. */
export function getReservedCostUsdmicro(estimate: {
  estimated_cost_usdmicro: number;
  reserved_cost_usdmicro?: number;
}) {
  if (isAmount(estimate.reserved_cost_usdmicro)) {
    return estimate.reserved_cost_usdmicro;
  }
  return Math.ceil(
    estimate.estimated_cost_usdmicro * FALLBACK_RESERVATION_MULTIPLIER,
  );
}

/** Tokens missing from the wallet to start; 0 when enough or not known yet. */
export function getShortfallTokens(
  reservedCostUsdmicro: number | null | undefined,
  balanceUsdmicro: number | undefined,
) {
  if (!isAmount(reservedCostUsdmicro) || balanceUsdmicro === undefined) {
    return 0;
  }
  const shortfall = reservedCostUsdmicro - balanceUsdmicro;
  return Math.max(0, Math.ceil(shortfall / USDMICRO_PER_TOKEN));
}

/**
 * Backend reservations require enough free balance before starting an image/video generation.
 * This client check catches wallets already in negative balance before submitting.
 */
export function isWalletInDebt(balanceUsdmicro: number | undefined) {
  return typeof balanceUsdmicro === "number" && balanceUsdmicro < 0;
}
