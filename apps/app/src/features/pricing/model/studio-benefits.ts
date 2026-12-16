import { type SchemaSubscriptionPlanResponse } from "@/shared/api";

/** The model subtitles are made with; a plan without it cannot make any, whatever its limits say. */
const SUBTITLE_MODEL = "GOOGLE_GEMINI_3_5_TRANSCRIBE";
const STUDIO_SCOPES = ["studio:read", "studio:write"];

export type StudioLimitKey =
  | "videoMinutes"
  | "dailyCount"
  | "dailyMinutes"
  | "monthlyMinutes";

export interface StudioBenefits {
  /** null: the plan cannot make subtitles. An empty list: it can, with no limit. */
  subtitleLimits: { key: StudioLimitKey; value: number }[] | null;
}

/** What a plan gives in the studio, or null when it has no studio. A limit of 0 (or null) is no limit. */
export const studioBenefits = (
  plan: Pick<
    SchemaSubscriptionPlanResponse,
    "scopes" | "allowed_models" | "settings" | "is_default" | "kind"
  >,
): StudioBenefits | null => {
  if (!STUDIO_SCOPES.every((scope) => plan.scopes.includes(scope))) return null;
  // A paid plan opens every model, so only the free (default) core plan can lack the subtitle model. A subtitle plan
  // has no model list at all: its limits are the whole story.
  if (
    plan.kind !== "caption" &&
    plan.is_default &&
    !plan.allowed_models.includes(SUBTITLE_MODEL)
  ) {
    return { subtitleLimits: null };
  }
  const studio = plan.settings?.studio;
  const limits: [StudioLimitKey, number | null | undefined][] = [
    [
      "videoMinutes",
      Math.ceil((studio?.transcript_max_duration_seconds ?? 0) / 60),
    ],
    ["dailyCount", studio?.transcript_daily_limit],
    ["dailyMinutes", studio?.transcript_daily_minutes_limit],
    ["monthlyMinutes", studio?.transcript_monthly_minutes_limit],
  ];
  return {
    subtitleLimits: limits.flatMap(([key, value]) =>
      value ? [{ key, value }] : [],
    ),
  };
};
