import { describe, expect, it } from "vite-plus/test";
import {
  type ConnectionFacts,
  connectionState,
  mainLimit,
  sortConnections,
  timeAgo,
} from "./connection";

const NOW = Date.parse("2026-12-22T12:00:00Z");
const make = (facts: Partial<ConnectionFacts> = {}): ConnectionFacts => ({
  created_at: "2026-12-01T00:00:00Z",
  expires_at: "2027-12-01T00:00:00Z",
  last_used_at: "2026-12-22T11:58:00Z",
  daily_limit_usdmicro: 1_000_000,
  monthly_limit_usdmicro: null,
  today: 0,
  month: 0,
  ...facts,
});

describe("connection state", () => {
  it("says what stops the tool before whether it is used", () => {
    expect(connectionState(make(), NOW)).toBe("active");
    expect(connectionState(make({ today: 1_000_000 }), NOW)).toBe("capped");
    expect(
      connectionState(make({ month: 5, monthly_limit_usdmicro: 5 }), NOW),
    ).toBe("capped");
    expect(connectionState(make({ last_used_at: null }), NOW)).toBe("unused");
    expect(
      connectionState(make({ last_used_at: "2026-12-02T00:00:00Z" }), NOW),
    ).toBe("idle");
  });

  it("does not call unknown spend a reached limit", () => {
    expect(connectionState(make({ today: null }), NOW)).toBe("active");
  });

  it("warns about expiry near the end, not at the start of a short key", () => {
    expect(
      connectionState(make({ expires_at: "2026-12-25T00:00:00Z" }), NOW),
    ).toBe("expiring");
    expect(
      connectionState(
        make({
          created_at: "2026-12-22T00:00:00Z",
          expires_at: "2026-12-29T00:00:00Z",
        }),
        NOW,
      ),
    ).toBe("active");
  });

  it("measures progress against the daily limit, else the monthly one", () => {
    expect(mainLimit(make({ today: 3 }))).toMatchObject({
      period: "today",
      spent: 3,
    });
    expect(
      mainLimit(
        make({
          daily_limit_usdmicro: null,
          monthly_limit_usdmicro: 9,
          month: 4,
        }),
      ),
    ).toEqual({ period: "month", spent: 4, limit: 9 });
  });

  it("puts stopped tools first, then the latest used", () => {
    const old = make({ last_used_at: "2026-12-20T00:00:00Z" });
    const recent = make();
    const stopped = make({
      last_used_at: "2026-12-10T00:00:00Z",
      today: 2_000_000,
    });
    expect(sortConnections([old, recent, stopped], NOW)).toEqual([
      stopped,
      recent,
      old,
    ]);
  });

  it("tells time in the largest whole unit", () => {
    expect(timeAgo("2026-12-22T11:58:00Z", NOW, "en")).toBe("2 minutes ago");
    expect(timeAgo("2026-12-22T09:00:00Z", NOW, "en")).toBe("3 hours ago");
    expect(timeAgo("2026-12-20T12:00:00Z", NOW, "en")).toBe("2 days ago");
  });
});
