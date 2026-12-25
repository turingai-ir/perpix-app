import type { DesignDocument } from "../model/document";

export interface FrameRequest {
  document: DesignDocument;
  /** The design's own size, in canvas pixels. */
  width: number;
  height: number;
  /** The moment to paint, in seconds. */
  time: number;
  /** The longest side of the picture to make; the design is drawn smaller to fit. */
  maxSide: number;
  /** The fonts the design draws with that the worker does not have, by family, as the font files' bytes. */
  fonts?: Record<string, ArrayBuffer>;
}

/** What the render worker offers. The `ImageBitmap` is transferred to the caller, not copied. */
export interface FrameApi {
  renderFrame: (request: FrameRequest) => Promise<ImageBitmap>;
}
