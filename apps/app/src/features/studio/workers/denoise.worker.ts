import { expose, transfer } from "comlink";

import type { DenoiseApi } from "./denoise-api";
import { denoiseAudio } from "./denoise-audio";

let cancelled = false;

const api: DenoiseApi = {
  denoise: async (file, mediaId, onProgress, audioHost) => {
    cancelled = false;
    const result = await denoiseAudio(
      file,
      mediaId,
      onProgress,
      () => cancelled,
      audioHost,
    );
    return result && transfer(result, [result.buffer]);
  },
  cancel: () => {
    cancelled = true;
  },
};

expose(api);
