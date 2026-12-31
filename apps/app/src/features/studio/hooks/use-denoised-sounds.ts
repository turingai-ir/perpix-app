import { useEffect, useRef, useState } from "react";

import type { VideoObject } from "../objects/video/video-model";
import { ensureDenoised, loadDenoised } from "../services/denoise-media";
import { resolveMedia } from "../services/video-media";
import type { MediaFile } from "../storage/media-file";

/**
 * Loads or generates denoised audio files for videos that enable noise removal.
 * The original video file plays until the cleaned audio is ready on this device.
 */
export function useDenoisedSounds(
  designId: string,
  videos: readonly VideoObject[],
) {
  const sounds = useRef(new Map<string, MediaFile>());
  const [soundVersion, setSoundVersion] = useState(0);

  const wantedSounds = videos
    .map((video) => `${video.id}:${video.mediaId}:${video.denoise ? 1 : 0}`)
    .join("|");

  useEffect(() => {
    let cancelled = false;
    const byId = new Map(videos.map((video) => [video.id, video]));
    let changed = false;

    for (const id of sounds.current.keys()) {
      const video = byId.get(id);
      if (!video?.denoise) {
        sounds.current.delete(id);
        changed = true;
      }
    }

    const found = (id: string, file: MediaFile | null) => {
      if (cancelled || !file) return;
      sounds.current.set(id, file);
      setSoundVersion((count) => count + 1);
    };

    for (const video of videos) {
      if (!video.denoise || sounds.current.has(video.id)) continue;
      void loadDenoised(designId, video.mediaId)
        .then(async (clean) => {
          if (clean) return clean;
          const file = await resolveMedia(designId, video);
          return file ? ensureDenoised(designId, video.mediaId, file) : null;
        })
        .then((clean) => found(video.id, clean))
        .catch(() => {});
    }

    if (changed) setSoundVersion((count) => count + 1);
    return () => {
      cancelled = true;
    };
    // Videos are keyed by `wantedSounds`; unrelated edits do not change their sound.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [designId, wantedSounds]);

  return { sounds, soundVersion };
}
