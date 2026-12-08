import { usePlaybackStats } from "../services/playback-stats";
import { deviceTier } from "../services/engine-capability";

/** Whether the page was opened with `?perf`, which shows how playback is doing on this device. */
export const perfOverlayWanted = () =>
  new URLSearchParams(window.location.search).has("perf");

/** A small read-out of the decoder's health for testing on a real phone; not for users. */
export function PerfOverlay() {
  const stats = usePlaybackStats();
  const tier = deviceTier();
  const rows: Array<[string, string]> = [
    ["fps", String(stats.fps)],
    ["late", `${Math.round(stats.lateShare * 100)}%`],
    ["decode", `${stats.side || tier.maxSide}px`],
    ["tier", `${tier.maxSide}px / ${tier.maxDecoders} decoders`],
    ["preview", stats.proxy === null ? "-" : stats.proxy ? "360p copy" : "original"],
    ["down/retry/fail", `${stats.downscales}/${stats.retries}/${stats.failures}`],
  ];
  return (
    <dl
      dir="ltr"
      data-testid="perf-overlay"
      className="pointer-events-none fixed start-2 top-2 z-50 grid grid-cols-[auto_auto] gap-x-2 rounded-control bg-black/70 px-2 py-1 font-mono text-caption text-white"
    >
      {rows.map(([name, value]) => (
        <div key={name} className="contents">
          <dt className="opacity-70">{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
