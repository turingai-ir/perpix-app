import { type SchemaSubscriptionPlanResponse } from "@/shared/api";

/** How long a video may be and how many can be made in a day; null is no limit. */
export interface ExportLimits {
  maxSeconds: number | null;
  perDay: number | null;
}

/** What a plan gives when the admin panel set nothing: the free plan is comfortable, a paid one ten times that. */
export const FREE_EXPORT: ExportLimits = { maxSeconds: 60, perDay: 5 };
export const PAID_EXPORT: ExportLimits = { maxSeconds: 600, perDay: 50 };

type Plan = Pick<SchemaSubscriptionPlanResponse, "is_default" | "settings">;

/** As the backend sends them; the generated types get these with their next generation. */
interface ExportSettings {
  export_max_duration_seconds?: number | null;
  export_daily_limit?: number | null;
}

/** 0 is how the admin panel says "no limit"; nothing at all leaves it to the default above. */
const limitOf = (set: number | null | undefined, fallback: number | null) => {
  if (set === 0) return null;
  return set ?? fallback;
};

export const exportLimits = (plan: Plan): ExportLimits => {
  const studio = plan.settings?.studio as ExportSettings | undefined;
  const fallback = plan.is_default ? FREE_EXPORT : PAID_EXPORT;
  return {
    maxSeconds: limitOf(
      studio?.export_max_duration_seconds,
      fallback.maxSeconds,
    ),
    perDay: limitOf(studio?.export_daily_limit, fallback.perDay),
  };
};
