import { describe, expect, it } from "vite-plus/test";

import { studioBenefits } from "./studio-benefits";

type Plan = Parameters<typeof studioBenefits>[0];

const plan = (studio: Record<string, number>, changes: Partial<Plan> = {}) =>
  ({
    scopes: ["studio:read", "studio:write"],
    allowed_models: ["GOOGLE_GEMINI_3_5_TRANSCRIBE"],
    settings: { studio },
    ...changes,
  }) as Plan;

describe("studioBenefits", () => {
  it("says nothing for a plan without both studio scopes", () => {
    expect(studioBenefits(plan({}, { scopes: ["studio:read"] }))).toBeNull();
  });

  it("offers the studio without subtitles when the free plan lacks the model", () => {
    expect(
      studioBenefits(plan({}, { allowed_models: [], is_default: true })),
    ).toEqual({ subtitleLimits: null });
  });

  it("gives the free subtitle plan its limits although it lists no models", () => {
    expect(
      studioBenefits(
        plan(
          { transcript_daily_limit: 20 },
          { allowed_models: [], is_default: true, kind: "caption" },
        ),
      ),
    ).toEqual({ subtitleLimits: [{ key: "dailyCount", value: 20 }] });
  });

  it("gives a paid plan subtitles whatever its model list says", () => {
    expect(
      studioBenefits(plan({}, { allowed_models: [], is_default: false })),
    ).toEqual({ subtitleLimits: [] });
  });

  it("lists only the limits that are set, the video length in minutes", () => {
    const limits = studioBenefits(
      plan({
        transcript_max_duration_seconds: 600,
        transcript_daily_limit: 0,
        transcript_daily_minutes_limit: 10,
        transcript_monthly_minutes_limit: 0,
      }),
    )?.subtitleLimits;

    expect(limits).toEqual([
      { key: "videoMinutes", value: 10 },
      { key: "dailyMinutes", value: 10 },
    ]);
  });

  it("has no limits to list when every one is zero", () => {
    expect(studioBenefits(plan({}))).toEqual({ subtitleLimits: [] });
  });
});
