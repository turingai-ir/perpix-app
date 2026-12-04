import type { DesignDocument } from "../model/document";

export type ExportFormat = "mp4" | "webm";

export interface ExportRequest {
  document: DesignDocument;
  /** The design's own size, in canvas pixels. */
  width: number;
  height: number;
  format: ExportFormat;
  /** The videos' files, by their `mediaId`. A `File` is sent to the worker without being read. */
  media: Record<string, Blob>;
}

export interface ExportResult {
  /** The finished file. It is transferred to the caller, not copied. */
  buffer: ArrayBuffer;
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
  ) => Promise<ExportResult>;
  /** Stops the export that is running; its `exportVideo` rejects. */
  cancel: () => void;
}
