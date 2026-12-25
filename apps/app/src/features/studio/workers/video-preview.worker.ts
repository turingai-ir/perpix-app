import type { MediaFile } from "../services/media-file";
import { expose, transfer } from "comlink";

import type { PlaybackEvent } from "../model/playback-event";
import { VideoSession } from "../services/video-session";

/** What the editor asks of a video's decoder in the Worker (see `WorkerVideoSession`). */
export interface PreviewApi {
  open: (
    file: MediaFile,
    onFrame: (bitmap: ImageBitmap) => void,
    onError: () => void,
    onEvent: (event: PlaybackEvent) => void,
  ) => void;
  seek: (time: number) => Promise<void>;
  play: (time: number) => Promise<void>;
  release: () => void;
  dispose: () => void;
}

const target = new OffscreenCanvas(1, 1);
let session: VideoSession | null = null;

const api: PreviewApi = {
  open: (file, onFrame, onError, onEvent) => {
    session = new VideoSession(
      file,
      target,
      () => {
        const bitmap = target.transferToImageBitmap();
        onFrame(transfer(bitmap, [bitmap]));
      },
      onError,
      onEvent,
    );
  },
  seek: async (time) => session?.seek(time),
  play: async (time) => session?.play(time),
  release: () => session?.release(),
  dispose: () => {
    session?.dispose();
    session = null;
  },
};

expose(api);
