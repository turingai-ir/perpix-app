import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

const recordMetric = vi.fn();
vi.mock("@/shared/lib/observability", () => ({ recordMetric }));

const { reportPlayback } = await import("./playback-telemetry");
const { playbackStatsNow } = await import("./playback-stats");

describe("reportPlayback for the video element", () => {
  beforeEach(() => {
    recordMetric.mockClear();
    vi.spyOn(Math, "random").mockReturnValue(0);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("sends a sampled window's drift in milliseconds and its dropped share", () => {
    reportPlayback({ type: "sync", drift: 0.12, dropShare: 0.05 });

    expect(recordMetric).toHaveBeenCalledWith(
      "distribution",
      "studio.playback.drift_ms",
      120,
      { engine: "native" },
    );
    expect(recordMetric).toHaveBeenCalledWith(
      "distribution",
      "studio.playback.drop_share",
      0.05,
      { engine: "native" },
    );
  });

  it("leaves the dropped share out when the browser does not count frames", () => {
    reportPlayback({ type: "sync", drift: 0.02, dropShare: null });

    expect(recordMetric).toHaveBeenCalledTimes(1);
  });

  it("does not send most windows", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.9);
    reportPlayback({ type: "sync", drift: 0.02, dropShare: 0 });

    expect(recordMetric).not.toHaveBeenCalled();
  });

  it.each(["stall", "resync", "fallback"] as const)(
    "counts every %s",
    (type) => {
      reportPlayback({ type });

      expect(recordMetric).toHaveBeenCalledWith(
        "count",
        `studio.playback.${type}`,
        1,
        { engine: "native" },
      );
    },
  );

  it("does not count the video element's troubles as decoder failures", () => {
    const before = playbackStatsNow().failures;
    reportPlayback({ type: "stall" });
    reportPlayback({ type: "resync" });
    reportPlayback({ type: "fallback" });

    const after = playbackStatsNow();
    expect(after.failures).toBe(before);
    expect(after.stalls).toBeGreaterThan(0);
    expect(after.resyncs).toBeGreaterThan(0);
    expect(after.fallbacks).toBeGreaterThan(0);
  });
});
