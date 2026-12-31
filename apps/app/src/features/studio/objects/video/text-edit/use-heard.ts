import { useEffect, useState } from "react";

import { captureError } from "@/shared/lib/observability";
import { canDenoise } from "../../../services/denoise-media";
import { findSpeech } from "../../../services/find-speech";
import { resolveMedia } from "../../../services/video-media";
import type { VideoObject } from "../video-model";
import type { Heard } from "./text-items";

/**
 * What is heard in each video, one video after another. The text is usable without it: cuts then follow the words'
 * own times, and sounds with no word are not listed.
 */
export function useHeard(designId: string, videos: readonly VideoObject[]) {
  const [heard, setHeard] = useState<ReadonlyMap<string, Heard>>(new Map());
  const [listening, setListening] = useState(false);
  const files = videos.map((video) => video.mediaId).join();

  useEffect(() => {
    // It hears the sound with the noise remover's engine, so it runs where that does.
    if (!files || !canDenoise()) return;
    const controller = new AbortController();
    const { signal } = controller;
    const listen = async () => {
      setListening(true);
      for (const video of videos) {
        try {
          const file = await resolveMedia(designId, video);
          if (!file) continue;
          const found = await findSpeech(
            designId,
            video.mediaId,
            file,
            () => {},
            signal,
          );
          if (signal.aborted) return;
          if (found) {
            setHeard((map) => new Map(map).set(video.mediaId, found));
          }
        } catch (error) {
          if (signal.aborted) return;
          captureError(error);
        }
      }
      setListening(false);
    };
    void listen();
    return () => controller.abort();
    // The sound belongs to the files: cutting does not change what is heard in them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [designId, files]);

  return { heard, listening };
}
