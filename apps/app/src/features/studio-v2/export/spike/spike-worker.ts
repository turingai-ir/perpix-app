import { createWorkerPort, type WorkerPort } from "@/shared/lib/worker";
import type { SpikeApi } from "./spike-api";

/** A spike worker of its own. Dispose it when done; disposing also stops what it is doing. */
export const openSpikeWorker = (): WorkerPort<SpikeApi> =>
  createWorkerPort<SpikeApi>(
    new Worker(new URL("../../workers/spike.worker.ts", import.meta.url), {
      type: "module",
    }),
  );

/** Runs `task` with a fresh worker and ends the worker after it, whatever happens. */
export async function withSpikeWorker<T>(
  task: (port: WorkerPort<SpikeApi>) => Promise<T>,
): Promise<T> {
  const port = openSpikeWorker();
  try {
    return await task(port);
  } finally {
    port.dispose();
  }
}
