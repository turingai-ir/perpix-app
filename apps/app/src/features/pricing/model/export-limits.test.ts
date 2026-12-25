import { describe, expect, it } from "vite-plus/test";

import { FREE_EXPORT, PAID_EXPORT, exportLimits } from "./export-limits";

type Plan = Parameters<typeof exportLimits>[0];

const plan = (is_default: boolean, studio?: object) =>
  ({ is_default, settings: { studio } }) as unknown as Plan;

describe("exportLimits", () => {
  it("gives a paid plan ten times the free one when nothing is set", () => {
    expect(exportLimits(plan(true))).toEqual(FREE_EXPORT);
    expect(exportLimits(plan(false))).toEqual(PAID_EXPORT);
    expect(PAID_EXPORT.maxSeconds).toBe(FREE_EXPORT.maxSeconds! * 10);
    expect(PAID_EXPORT.perDay).toBe(FREE_EXPORT.perDay! * 10);
  });

  it("follows the admin panel, where 0 is no limit and null is nothing set", () => {
    expect(
      exportLimits(
        plan(true, {
          export_max_duration_seconds: 120,
          export_daily_limit: 0,
        }),
      ),
    ).toEqual({ maxSeconds: 120, perDay: null });
    expect(exportLimits(plan(true, { export_daily_limit: null })).perDay).toBe(
      FREE_EXPORT.perDay,
    );
  });
});
