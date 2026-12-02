import { proxy, releaseProxy, wrap, type Remote } from "comlink";

/** A worker's API as the main thread sees it: calls return promises, and it can be shut down. */
export interface WorkerPort<Api> {
  api: Remote<Api>;
  /** Ends the worker. Calls still waiting never settle, so abort them first. */
  dispose: () => void;
}

/**
 * Starts `worker` and talks to it through `comlink`, so a call to the worker reads like a call to a function.
 * The worker itself is created by the caller (`new Worker(new URL(…, import.meta.url), { type: "module" })`),
 * because the bundler only recognises that exact form; this is the part that is the same for every worker.
 *
 * Send what is big (an `ImageBitmap`, an `ArrayBuffer`) with `transfer`, so it moves instead of being copied.
 */
export function createWorkerPort<Api>(worker: Worker): WorkerPort<Api> {
  const api = wrap<Api>(worker);
  return {
    api,
    dispose: () => {
      api[releaseProxy]();
      worker.terminate();
    },
  };
}

/** A callback that a worker can call back into, for progress. */
export const callback = proxy;
