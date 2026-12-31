import { useSyncExternalStore } from "react";

import { mediaStatus, subscribeMedia } from "../../services/video-media";

/** Whether a video's file is on this device: loading, ready, missing, or one this browser cannot play. */
export const useMediaStatus = (designId: string, mediaId: string) =>
  useSyncExternalStore(subscribeMedia, () => mediaStatus(designId, mediaId));
