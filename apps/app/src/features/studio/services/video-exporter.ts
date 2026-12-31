import { callback, createWorkerPort } from "@/shared/lib/worker";
import { cleanKey } from "../model/clean-sound";
import { EXPORT_FOLDER } from "../workers/export-target";
import { createAudioFeedHost } from "./audio-feed-host";
import { ledger } from "./resource-ledger";
import type { ExportApi, ExportRequest } from "../workers/export-api";

export interface VideoExport {
  /** Resolves with the finished video. Rejects if it was cancelled or the browser cannot make it. */
  result: Promise<{ blob: Blob; silent: boolean }>;
  cancel: () => void;
}

/** The finished export: read from OPFS when the worker wrote it there, else made from its bytes. */
async function finishedFile(
  buffer: ArrayBuffer | undefined,
  file: string | undefined,
  type: string,
): Promise<Blob> {
  if (buffer) return new Blob([buffer], { type });
  if (!file) throw new Error("The export has no file");
  const root = await navigator.storage.getDirectory();
  const folder = await root.getDirectoryHandle(EXPORT_FOLDER);
  const written = await (await folder.getFileHandle(file)).getFile();
  // The type is the export's, whatever OPFS says; it names the download's kind.
  return new Blob([written], { type });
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
  const audioHost = createAudioFeedHost({
    ...request.media,
    ...Object.fromEntries(
      Object.entries(request.sound ?? {}).map(([id, blob]) => [
        cleanKey(id),
        blob,
      ]),
    ),
  });
  let finished = false;
  const result = port.api
    .exportVideo(request, callback(onProgress), callback(audioHost))
    .then(async ({ buffer, file, mimeType, silent }) => ({
      blob: await finishedFile(buffer, file, mimeType),
      silent,
    }))
    .finally(() => {
      finished = true;
      audioHost.dispose();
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
