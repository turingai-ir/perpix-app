import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const eventSpy = vi.fn();
const initSpy = vi.fn();
const setTagSpy = vi.fn();

vi.mock("@microsoft/clarity", () => ({
  default: {
    init: initSpy,
    event: eventSpy,
    setTag: setTagSpy,
    upgrade: vi.fn(),
  },
}));

describe("analytics trackEvent queue", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    eventSpy.mockClear();
    initSpy.mockClear();
    setTagSpy.mockClear();
    vi.stubGlobal("document", { readyState: "complete" });
    vi.stubGlobal("window", {
      matchMedia: () => ({ matches: false }),
      addEventListener: vi.fn(),
    });
    vi.stubEnv("VITE_APP_CLARITY_PROJECT_ID", "test-project");
    vi.stubEnv("VITE_APP_CLARITY_IN_DEV", "true");
    vi.stubGlobal("__APP_RELEASE__", "1.0.0");
  });

  it("queues events before Clarity loads and flushes them after init", async () => {
    const { initAnalytics, trackEvent } = await import("./index");
    trackEvent("pricing_open:caption");
    trackEvent("wallet_charge_open");
    expect(eventSpy).not.toHaveBeenCalled();

    initAnalytics();
    await new Promise((resolve) => setTimeout(resolve, 25));
    expect(initSpy).toHaveBeenCalledWith("test-project");
    expect(eventSpy.mock.calls.map((c) => c[0])).toEqual([
      "pricing_open:caption",
      "wallet_charge_open",
    ]);

    trackEvent("api_key_created");
    expect(eventSpy).toHaveBeenCalledWith("api_key_created");
  });

  it("caps queued events so a blocked SDK cannot grow without bound", async () => {
    const { initAnalytics, trackEvent } = await import("./index");
    for (let i = 0; i < 60; i++) trackEvent(`evt_${i}`);

    initAnalytics();
    await new Promise((resolve) => setTimeout(resolve, 25));
    expect(eventSpy).toHaveBeenCalledTimes(50);
    expect(eventSpy.mock.calls[0]?.[0]).toBe("evt_0");
    expect(eventSpy.mock.calls[49]?.[0]).toBe("evt_49");
  });
});
