import { callback } from "@/shared/lib/worker";
import { openSpikeWorker } from "./spike-worker";
import { bestJob } from "./support";

/** Long enough that the export is still running when the person comes back. */
const FRAMES = 30 * 600;
/** Give up if the tab is never hidden and shown again. */
const TIMEOUT = 5 * 60 * 1000;

/**
 * Experiment 7: a 4K export starts; the person hides the tab (or locks the phone) for about a minute and comes back.
 * Frames counted while hidden, against the speed while visible. `onFrames` shows the counter as it runs.
 */
export async function measureHiddenTab(onFrames: (frames: number) => void) {
  const job =
    (await bestJob("4k30", FRAMES)) ?? (await bestJob("1080p30", FRAMES));
  if (!job) return { error: "no supported codec" };
  const wakeLock = await navigator.wakeLock
    ?.request("screen")
    .catch(() => null);
  let frames = 0;
  const port = openSpikeWorker();
  const started = performance.now();
  void port.api
    .encode(
      job,
      callback((count: number) => {
        frames = count;
        onFrames(count);
      }),
    )
    .catch(() => {});
  try {
    return await new Promise<Record<string, unknown>>((resolve) => {
      let hiddenAt = 0;
      let framesAtHide = 0;
      const finish = (result: Record<string, unknown>) => {
        window.clearTimeout(timer);
        document.removeEventListener("visibilitychange", onChange);
        resolve({ codec: job.codec, wakeLock: Boolean(wakeLock), ...result });
      };
      const onChange = () => {
        const now = performance.now();
        if (document.hidden) {
          hiddenAt = now;
          framesAtHide = frames;
          return;
        }
        if (!hiddenAt) return;
        const visibleSeconds = (hiddenAt - started) / 1000;
        const hiddenSeconds = (now - hiddenAt) / 1000;
        finish({
          hiddenSeconds: Math.round(hiddenSeconds),
          framesWhileHidden: frames - framesAtHide,
          fpsVisible: Number((framesAtHide / visibleSeconds).toFixed(1)),
          fpsHidden: Number(
            ((frames - framesAtHide) / hiddenSeconds).toFixed(1),
          ),
        });
      };
      const timer = window.setTimeout(
        () =>
          finish({ error: "the tab was not hidden and shown again", frames }),
        TIMEOUT,
      );
      document.addEventListener("visibilitychange", onChange);
    });
  } finally {
    port.dispose();
    await wakeLock?.release().catch(() => {});
  }
}
