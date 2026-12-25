/**
 * How a front camera video is turned left to right.
 * - `matrix`: the MP4 says to show it mirrored; the picture is copied as it is, so it is quick and loses nothing.
 * - `bake`: every frame is encoded again, mirrored. For a phone where something ignores the matrix.
 */
export type MirrorMethod = "matrix" | "bake";

/** Set to `bake` over DevTools to compare the two on a device without building again. */
const METHOD_KEY = "studio-v2:mirror-method";
const DEFAULT_METHOD: MirrorMethod = "matrix";
const BAKE_BITRATE = 6_000_000;

export function mirrorMethod(): MirrorMethod {
  try {
    const set = localStorage.getItem(METHOD_KEY);
    return set === "bake" || set === "matrix" ? set : DEFAULT_METHOD;
  } catch {
    return DEFAULT_METHOD;
  }
}

/** What mediabunny's conversion is told, to mirror a video by `method`. The one place that decides. */
export const mirrorVideoOptions = (method: MirrorMethod) =>
  method === "bake"
    ? {
        flip: true,
        allowTransformationMetadata: false,
        bitrate: BAKE_BITRATE,
      }
    : { flip: true };
