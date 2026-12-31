import { describe, expect, it } from "vite-plus/test";

import { SyncMeter } from "./sync-meter";

describe("SyncMeter", () => {
  it("says nothing until a window has passed", () => {
    const meter = new SyncMeter(2000);
    expect(meter.sample(0.1, 0, null)).toBeNull();
    expect(meter.sample(0.1, 1000, null)).toBeNull();
  });

  it("reports the average distance from the clock over a window, whichever side", () => {
    const meter = new SyncMeter(2000);
    meter.sample(0.1, 0, null);
    meter.sample(-0.3, 1000, null);
    expect(meter.sample(0.2, 2000, null)).toEqual({
      drift: 0.2,
      dropShare: null,
    });
  });

  it("reports the share of frames the browser dropped in the window", () => {
    const meter = new SyncMeter(2000);
    meter.sample(0, 0, { dropped: 10, total: 100 });
    const window = meter.sample(0, 2000, { dropped: 25, total: 160 });
    expect(window?.dropShare).toBeCloseTo(0.25);
  });

  it("starts a new window after reporting one", () => {
    const meter = new SyncMeter(2000);
    meter.sample(1, 0, null);
    meter.sample(1, 2000, null);
    expect(meter.sample(0, 2500, null)).toBeNull();
    expect(meter.sample(0, 4000, null)?.drift).toBe(0);
  });

  it("forgets a half-filled window on reset", () => {
    const meter = new SyncMeter(2000);
    meter.sample(1, 0, null);
    meter.reset();
    expect(meter.sample(0, 1500, null)).toBeNull();
    expect(meter.sample(0, 3500, null)?.drift).toBe(0);
  });
});
