import type { MediaFile } from "../services/media-file";
import type { AudioFeedHost } from "./audio-feed";

export interface DenoiseResult {
  /** The sound with its noise taken out, as an MP4 that has only sound in it. */
  buffer: ArrayBuffer;
  mimeType: string;
}

/** What the denoise worker offers. One sound is made at a time. */
export interface DenoiseApi {
  /**
   * Takes the noise out of the sound of `file`. `onProgress` is called with 0 to 100, at most once for each whole
   * percent. `audioHost` is the page, which decodes the sound this worker cannot (Safari before 26).
   */
  denoise: (
    file: MediaFile,
    mediaId: string,
    onProgress: (percent: number) => void,
    audioHost: AudioFeedHost,
  ) => Promise<DenoiseResult | null>;
  /** Stops the sound that is being made; its `denoise` rejects. */
  cancel: () => void;
}
