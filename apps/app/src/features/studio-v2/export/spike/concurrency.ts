import { openSpikeWorker } from "./spike-worker";
import { bestJob } from "./support";

const FRAMES = 60;

/** Experiment 3: one, two and three workers each with an encoder of the same config, at once. */
export async function measureConcurrency() {
  const job = await bestJob("1080p30", FRAMES);
  if (!job) return { error: "no supported codec at 1080p30" };
  const rows: Record<string, unknown>[] = [];
  for (let count = 1; count <= 3; count += 1) {
    const ports = Array.from({ length: count }, openSpikeWorker);
    try {
      const outcomes = await Promise.all(
        ports.map(({ api }) => api.encode(job)),
      );
      rows.push({
        workers: count,
        codec: job.codec,
        results: outcomes.map(({ ok, stage, error, fps }) => ({
          ok,
          stage,
          error,
          fps: Number(fps.toFixed(1)),
        })),
      });
    } finally {
      ports.forEach((port) => port.dispose());
    }
  }
  return rows;
}
