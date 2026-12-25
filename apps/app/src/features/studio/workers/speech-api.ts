import type { Span } from "../model/skips";
import type { MediaFile } from "../storage/media-file";
import type { AudioFeedHost } from "./audio-feed";

/** What the speech worker offers. */
export interface SpeechApi {
  /**
   * Where someone speaks in `file`, in seconds; null when it has no sound this browser can read. `onProgress` is
   * called with 0 to 100. `audioHost` is the page, which decodes the sound this worker cannot (Safari before 26).
   */
  find: (
    file: MediaFile,
    mediaId: string,
    onProgress: (percent: number) => void,
    audioHost: AudioFeedHost,
  ) => Promise<Span[] | null>;
}
