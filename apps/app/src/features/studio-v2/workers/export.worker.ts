import { expose, transfer } from "comlink";

import type { ExportApi } from "./export-api";
import { measureEncodingSpeed } from "./export-probe";
import { exportVideo } from "./export-video";

let cancelled = false;

const api: ExportApi = {
  exportVideo: async (request, onProgress, audioHost) => {
    cancelled = false;
    const result = await exportVideo(
      request,
      onProgress,
      () => cancelled,
      audioHost,
    );
    return transfer(result, result.buffer ? [result.buffer] : []);
  },
  probe: async (sizes) => {
    const speeds: number[] = [];
    // One after another: each measure uses the encoder as fully as it can.
    for (const { width, height } of sizes) {
      speeds.push(await measureEncodingSpeed(width, height));
    }
    return speeds;
  },
  cancel: () => {
    cancelled = true;
  },
};

expose(api);
