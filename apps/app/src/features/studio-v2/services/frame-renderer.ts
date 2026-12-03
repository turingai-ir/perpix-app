import { createWorkerPort, type WorkerPort } from "@/shared/lib/worker";
import { ledger } from "./resource-ledger";
import type { FrameApi, FrameRequest } from "../workers/frame-api";
import { renderFrame } from "../workers/render-frame";

/** Paints a frame of a design. Where it runs is the adapter's business, not the caller's. */
export interface FrameRenderer {
  render: (request: FrameRequest) => Promise<ImageBitmap>;
  dispose: () => void;
}

const canUseWorker = () =>
  typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined";

/** The same painting on the page's own thread, for a browser without what the worker needs. */
export const createMainThreadRenderer = (): FrameRenderer => ({
  render: renderFrame,
  dispose: () => {},
});

/** Paints in a worker, so the page stays free for the user's input while a frame is made. */
export const createWorkerRenderer = (): FrameRenderer => {
  const port: WorkerPort<FrameApi> = createWorkerPort<FrameApi>(
    new Worker(new URL("../workers/render.worker.ts", import.meta.url), {
      type: "module",
    }),
  );
  const release = ledger.open("worker");
  return {
    render: (request) => port.api.renderFrame(request),
    dispose: () => {
      port.dispose();
      release();
    },
  };
};

/** A worker where there is support for one, the page's own thread where there is not. */
export const createFrameRenderer = (): FrameRenderer =>
  canUseWorker() ? createWorkerRenderer() : createMainThreadRenderer();
