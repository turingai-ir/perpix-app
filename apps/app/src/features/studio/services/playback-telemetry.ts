import { recordMetric } from "@/shared/lib/observability";
import type { PlaybackEvent } from "../model/playback-event";
import { deviceTier } from "./engine-capability";
import { recordStatsEvent } from "./playback-stats";

/** One window in this many is reported: a window comes every second or two of playing, for every video. */
const WINDOW_SAMPLE = 5;

/** What the `<video>` element reports is told apart from what the frame decoder does. */
const NATIVE = { engine: "native" };

/** Sends what the decoder tells to Sentry's metrics, to tune the thresholds from real devices. */
export function reportPlayback(event: PlaybackEvent) {
  recordStatsEvent(event);
  if (event.type === "window") {
    if (Math.random() >= 1 / WINDOW_SAMPLE) return;
    recordMetric(
      "distribution",
      "studio.playback.late_share",
      event.lateShare,
      {
        side: event.side,
      },
    );
    return;
  }
  if (event.type === "sync") {
    if (Math.random() >= 1 / WINDOW_SAMPLE) return;
    recordMetric(
      "distribution",
      "studio.playback.drift_ms",
      Math.round(event.drift * 1000),
      NATIVE,
    );
    if (event.dropShare !== null) {
      recordMetric(
        "distribution",
        "studio.playback.drop_share",
        event.dropShare,
        NATIVE,
      );
    }
    return;
  }
  if (
    event.type === "stall" ||
    event.type === "resync" ||
    event.type === "fallback"
  ) {
    recordMetric("count", `studio.playback.${event.type}`, 1, NATIVE);
    return;
  }
  if (event.type === "downscale") {
    recordMetric("count", "studio.playback.downscale", 1, { side: event.side });
    return;
  }
  recordMetric("count", `studio.playback.${event.type}`, 1, {});
}

let tierReported = false;

/** Once per visit: which tier this device started in, with the device facts the tier came from. */
export function reportTier() {
  if (tierReported) return;
  tierReported = true;
  const tier = deviceTier();
  const memory = (navigator as Navigator & { deviceMemory?: number })
    .deviceMemory;
  recordMetric("count", "studio.playback.tier", 1, {
    side: tier.maxSide,
    cores: navigator.hardwareConcurrency ?? 0,
    memory: memory ?? 0,
  });
}
