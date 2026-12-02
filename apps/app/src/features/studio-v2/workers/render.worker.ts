import { expose, transfer } from "comlink";

import type { FrameApi } from "./frame-api";
import { renderFrame } from "./render-frame";

const api: FrameApi = {
  renderFrame: async (request) => {
    const bitmap = await renderFrame(request);
    return transfer(bitmap, [bitmap]);
  },
};

expose(api);
