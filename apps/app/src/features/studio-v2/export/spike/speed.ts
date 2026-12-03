import type { TierId } from "../types";
import { withSpikeWorker } from "./spike-worker";
import { bestJob, tierById } from "./support";

const FRAMES = 120;
const TIERS_TO_TIME: TierId[] = ["1080p30", "1080p60", "4k30", "4k60"];

/** Experiment 2: frames painted and encoded each second, and that speed as a multiple of real time. */
export async function measureSpeed() {
  const rows: Record<string, unknown>[] = [];
  for (const id of TIERS_TO_TIME) {
    const job = await bestJob(id, FRAMES);
    if (!job) {
      rows.push({ tier: id, error: "no supported codec" });
      continue;
    }
    const outcome = await withSpikeWorker(({ api }) => api.encode(job));
    rows.push({
      tier: id,
      codec: job.codec,
      hardware: job.hardware,
      ok: outcome.ok,
      error: outcome.error,
      fps: Number(outcome.fps.toFixed(1)),
      realTime: Number((outcome.fps / tierById(id).fps).toFixed(2)),
      memory: outcome.memory,
    });
  }
  return rows;
}
