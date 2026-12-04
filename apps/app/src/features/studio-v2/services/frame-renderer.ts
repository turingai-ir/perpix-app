import { createWorkerPort, type WorkerPort } from "@/shared/lib/worker";
import { ledger } from "./resource-ledger";
import type { FrameApi, FrameRequest } from "../workers/frame-api";

/** Paints a frame of a design. Every browser it targets has `Worker` and `OffscreenCanvas`, so it is always a worker. */
export interface FrameRenderer {
  render: (request: FrameRequest) => Promise<ImageBitmap>;
  dispose: () => void;
}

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
