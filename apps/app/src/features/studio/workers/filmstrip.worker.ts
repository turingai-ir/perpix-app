import type { MediaFile } from "../services/media-file";
import { expose, transfer } from "comlink";

import { decodeStripFrames } from "../services/filmstrip-frames";

export interface StripBitmaps {
  frames: ImageBitmap[];
  step: number;
  width: number;
  height: number;
}

export interface FilmstripApi {
  decode: (file: MediaFile) => Promise<StripBitmaps | null>;
}

const api: FilmstripApi = {
  decode: async (file) => {
    const strip = await decodeStripFrames(file);
    if (!strip) return null;
    const frames = await Promise.all(
      strip.frames.map((frame) => createImageBitmap(frame as OffscreenCanvas)),
    );
    return transfer({ ...strip, frames }, frames);
  },
};

expose(api);
