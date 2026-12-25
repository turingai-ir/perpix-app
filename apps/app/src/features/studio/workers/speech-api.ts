import type { Span } from "../model/skips";
import type { MediaFile } from "../storage/media-file";
import type { AudioFeedHost } from "./audio-feed";

/** What listening to a video finds. */
export interface Heard {
  /** Where someone speaks, in seconds of the file. */
  speech: Span[];
  /** How loud the file is, in decibels, every hundredth of a second (see `model/word-cuts`). */
  envelope: Float32Array;
}

/** What the speech worker offers. */
export interface SpeechApi {
  /**
   * What is heard in `file`; null when it has no sound this browser can read. `onProgress` is
   * called with 0 to 100. `audioHost` is the page, which decodes the sound this worker cannot (Safari before 26).
   */
  find: (
    file: MediaFile,
    mediaId: string,
    onProgress: (percent: number) => void,
    audioHost: AudioFeedHost,
  ) => Promise<Heard | null>;
}
