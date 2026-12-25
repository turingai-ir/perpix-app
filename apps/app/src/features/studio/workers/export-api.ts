import type { MediaFile } from "../services/media-file";
import type { DesignDocument } from "../model/document";
import type { AudioFeedHost } from "./audio-feed";

import type { ExportQuality } from "../model/export-quality";

export type ExportFormat = "mp4" | "webm";

export interface ExportRequest {
  document: DesignDocument;
  /** The design's own size, in canvas pixels. */
  width: number;
  height: number;
  format: ExportFormat;
  /** Frames a second; the design's own when it is not given. */
  fps?: number;
  /** How sharp the video is; the sharpest when it is not given. */
  quality?: ExportQuality;
  /** The videos' files, by their `mediaId`. A `File` is sent to the worker without being read. */
  media: Record<string, MediaFile>;
  /**
   * The sound of the videos that are played without their noise, by `mediaId`: the picture is read from `media`
   * and the sound from here. A video that asks for it and has none here sounds as recorded.
   */
  sound?: Record<string, MediaFile>;
  /** The fonts the user brought that the captions draw with, by family, as the font files' bytes. */
  fonts?: Record<string, ArrayBuffer>;
}

export interface ExportResult {
  /** The finished file, when it was made in memory. It is transferred to the caller, not copied. */
  buffer?: ArrayBuffer;
  /** The finished file's name in OPFS's `export-tmp` folder, when it was written there as it was made. */
  file?: string;
  mimeType: string;
  /** The design had sound, but this browser could not encode any: the video was made without it. */
  silent: boolean;
}

/** What the export worker offers. One export runs at a time. */
export interface ExportApi {
  /** `onProgress` is called with 0 to 100, at most once for each whole percent. */
  exportVideo: (
    request: ExportRequest,
    onProgress: (percent: number) => void,
    /** The page, which decodes the sound this worker cannot. */
    audioHost: AudioFeedHost,
  ) => Promise<ExportResult>;
  /** How many frames a second this device encodes at each size, 0 where it cannot encode it. */
  probe: (sizes: { width: number; height: number }[]) => Promise<number[]>;
  /** Stops the export that is running; its `exportVideo` rejects. */
  cancel: () => void;
}
