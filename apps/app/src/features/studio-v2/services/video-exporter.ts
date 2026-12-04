import { callback, createWorkerPort } from "@/shared/lib/worker";
import { ledger } from "./resource-ledger";
import type { ExportApi, ExportRequest } from "../workers/export-api";

export interface VideoExport {
  /** Resolves with the finished video. Rejects if it was cancelled or the browser cannot make it. */
  result: Promise<{ blob: Blob; silent: boolean }>;
  cancel: () => void;
}

/**
 * Exports a design as a video in a worker of its own, which is ended when the export is. Nothing is drawn or
 * encoded on the page's thread, so the editor stays usable while it runs.
 */
export function exportDesignVideo(
  request: ExportRequest,
  onProgress: (percent: number) => void,
): VideoExport {
  const port = createWorkerPort<ExportApi>(
    new Worker(new URL("../workers/export.worker.ts", import.meta.url), {
      type: "module",
    }),
  );
  const release = ledger.open("worker");
  let finished = false;
  const result = port.api
    .exportVideo(request, callback(onProgress))
    .then(({ buffer, mimeType, silent }) => ({
      blob: new Blob([buffer], { type: mimeType }),
      silent,
    }))
    .finally(() => {
      finished = true;
      port.dispose();
      release();
    });
  return {
    result,
    // Once the worker is gone there is nothing left to stop.
    cancel: () => {
      if (!finished) void port.api.cancel();
    },
  };
}
