import { describe, expect, it } from "vite-plus/test";

import {
  exceedsMaxDuration,
  isSameDay,
  minutesShortfall,
  timeUntil,
} from "./transcript-quota";

describe("timeUntil", () => {
  const now = Date.parse("2026-12-10T10:00:00Z");

  it("splits the wait into hours and minutes", () => {
    expect(timeUntil("2026-12-10T13:20:00Z", now)).toEqual({
      hours: 3,
      minutes: 20,
    });
  });

  it("rounds up to the minute, and never says zero", () => {
    expect(timeUntil("2026-12-10T10:00:10Z", now)).toEqual({
      hours: 0,
      minutes: 1,
    });
    expect(timeUntil("2026-12-10T09:00:00Z", now)).toEqual({
      hours: 0,
      minutes: 1,
    });
  });
});

describe("isSameDay", () => {
  it("tells today from tomorrow", () => {
    const now = new Date(2026, 11, 10, 10, 0).getTime();
    expect(isSameDay(new Date(2026, 11, 10, 23, 0).toISOString(), now)).toBe(
      true,
    );
    expect(isSameDay(new Date(2026, 11, 11, 1, 0).toISOString(), now)).toBe(
      false,
    );
  });
});

describe("exceedsMaxDuration", () => {
  it("refuses a sound longer than the plan allows", () => {
    expect(exceedsMaxDuration(601, 600)).toBe(true);
    expect(exceedsMaxDuration(600, 600)).toBe(false);
  });

  it("allows any length when the plan has no limit", () => {
    expect(exceedsMaxDuration(86_400, null)).toBe(false);
    expect(exceedsMaxDuration(86_400, undefined)).toBe(false);
  });
});

describe("minutesShortfall", () => {
  const left = (daily: number | null, monthly: number | null) => ({
    daily_seconds_remaining: daily,
    monthly_seconds_remaining: monthly,
  });

  it("allows a sound that fits what is left, or a plan with no minute limits", () => {
    expect(minutesShortfall(60, left(60, 600))).toBeNull();
    expect(minutesShortfall(86_400, left(null, null))).toBeNull();
  });

  it("names the window the sound does not fit, the month first", () => {
    expect(minutesShortfall(60.5, left(60, null))).toEqual({
      period: "daily",
      remaining: 60,
    });
    expect(minutesShortfall(100, left(50, 90))).toEqual({
      period: "monthly",
      remaining: 90,
    });
  });
});
