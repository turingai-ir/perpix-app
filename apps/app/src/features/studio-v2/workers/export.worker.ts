import { expose, transfer } from "comlink";

import type { ExportApi } from "./export-api";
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
  cancel: () => {
    cancelled = true;
  },
};

expose(api);
