import { describe, expect, it } from "vite-plus/test";
import {
  draftOf,
  planOf,
  splitSeconds,
  tehranTime,
  utcSeconds,
  type ScheduleTimes,
} from "./schedules";

const daily: ScheduleTimes = {
  by_clock: true,
  enabled: true,
  every_seconds: 86_400,
  at_seconds: 9 * 3600 + 40 * 60,
  shortest_seconds: 60,
};

const often: ScheduleTimes = {
  by_clock: false,
  enabled: true,
  every_seconds: 300,
  at_seconds: 0,
  shortest_seconds: 60,
};

const hourly: ScheduleTimes = {
  ...daily,
  every_seconds: 3600,
  at_seconds: 20 * 60,
};

describe("schedules of the regular work", () => {
  it("shows the time of a day in Tehran, also over midnight", () => {
    expect(tehranTime(daily.at_seconds)).toBe("13:10");
    expect(tehranTime(22 * 3600)).toBe("01:30");
    expect(utcSeconds("13:10")).toBe(daily.at_seconds);
    expect(utcSeconds("01:30")).toBe(22 * 3600);
  });

  it("uses the largest unit that divides the period", () => {
    expect(splitSeconds(15)).toEqual({ amount: 15, unit: "second" });
    expect(splitSeconds(300)).toEqual({ amount: 5, unit: "minute" });
    expect(splitSeconds(5400)).toEqual({ amount: 90, unit: "minute" });
    expect(splitSeconds(7200)).toEqual({ amount: 2, unit: "hour" });
    expect(splitSeconds(86_400)).toEqual({ amount: 1, unit: "day" });
  });

  it("sends back what it shows", () => {
    for (const schedule of [daily, often, hourly]) {
      expect(planOf(schedule, draftOf(schedule))).toEqual({
        plan: {
          enabled: true,
          every_seconds: schedule.every_seconds,
          at_seconds: schedule.at_seconds,
        },
      });
    }
  });

  it("refuses times that the server would refuse", () => {
    const draft = draftOf(often);
    expect(planOf(often, { ...draft, amount: "0" })).toEqual({
      error: "period",
    });
    expect(planOf(often, { ...draft, amount: "1.5" })).toEqual({
      error: "period",
    });
    expect(planOf(often, { ...draft, amount: "8", unit: "day" })).toEqual({
      error: "period",
    });
    expect(planOf(daily, { ...draftOf(daily), time: "" })).toEqual({
      error: "time",
    });
    expect(planOf(hourly, { ...draftOf(hourly), offset: "60" })).toEqual({
      error: "offset",
    });
  });

  it("allows work that the code does more often than each minute", () => {
    const quick = { ...often, every_seconds: 15, shortest_seconds: 15 };
    expect(planOf(quick, draftOf(quick))).toHaveProperty("plan");
    expect(planOf(quick, { ...draftOf(quick), amount: "14" })).toEqual({
      error: "period",
    });
  });
});
