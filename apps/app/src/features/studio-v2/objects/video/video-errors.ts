/**
 * What the file pickers accept. iOS shows the photo library for `video/*`; the extensions let a desktop pick a
 * file whose type the system does not know.
 */
export const VIDEO_ACCEPT = "video/*,.mp4,.mov,.webm,.m4v";

const KEYS: Record<string, string> = {
  VideoUnsupported: "features.studioV2.video.unsupported",
  VideoBrowserUnsupported: "features.studioV2.video.browserUnsupported",
  MediaStorageFull: "features.studioV2.video.storageFull",
  VideoMismatch: "features.studioV2.video.mismatch",
};

/** The message key that tells the user why a video could not be added or put back. */
export const videoErrorKey = (error: unknown): string =>
  (error instanceof Error && KEYS[error.name]) ||
  "features.studioV2.video.failed";
