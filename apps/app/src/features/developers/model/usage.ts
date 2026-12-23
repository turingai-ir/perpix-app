import type {
  SchemaLlmRefusalReasonEnum,
  SchemaLlmUserDailyUsagePointResponse,
} from "@/shared/api";

export const USAGE_PERIODS = [1, 7, 30] as const;
export type UsagePeriod = (typeof USAGE_PERIODS)[number];

/** What the user can do about a refused request; null when only waiting or changing the request helps. */
export type RefusalFix = "charge" | "limit" | "newKey" | "models" | null;

export const REFUSAL_FIXES: Record<SchemaLlmRefusalReasonEnum, RefusalFix> = {
  insufficient_balance: "charge",
  daily_limit: "limit",
  monthly_limit: "limit",
  // The total limit of an old key cannot be edited here.
  key_limit: "newKey",
  model_not_found: "models",
  rate_limit: null,
  unsupported_request: null,
  unavailable: null,
};

const DAY_MS = 24 * 60 * 60 * 1000;

/** core-api counts Tehran days. */
const tehranDate = (moment: number) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran" }).format(moment);

/** Every day of the period, oldest first: the report leaves out days without requests. */
export function spendByDay(
  daily: readonly SchemaLlmUserDailyUsagePointResponse[],
  days: number,
  now: number,
): { date: string; usdmicro: number }[] {
  const charged = new Map(daily.map((day) => [day.date, day.charged_usdmicro]));
  return Array.from({ length: days }, (_, index) => {
    const date = tehranDate(now - (days - 1 - index) * DAY_MS);
    return { date, usdmicro: charged.get(date) ?? 0 };
  });
}
