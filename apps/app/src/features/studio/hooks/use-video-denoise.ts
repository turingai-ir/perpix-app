import { useEffect, useRef, useState } from "react";
import { toast } from "@perpix/ui/components/toast";

import { captureError } from "@/shared/lib/observability";
import { trackEvent } from "@/shared/lib/analytics";
import { useAppTranslate } from "@/shared/hooks";
import type { VideoObject } from "../objects/video/video-model";
import { canDenoise, ensureDenoised } from "../services/denoise-media";
import { resolveMedia } from "../services/video-media";

export type DenoiseState = "off" | "working" | "on";

/**
 * The noise of a video's sound taken out or put back. Starting makes the clean sound first (a minute for a long
 * video, with its progress), and only then does the video ask for it; going back to the original is at once.
 * Leaving the editor, or the video it belongs to, stops a sound that is still being made.
 */
export function useVideoDenoise(
  designId: string,
  video: VideoObject,
  onChange: (patch: { denoise: boolean }) => void,
) {
  const { t } = useAppTranslate();
  const [percent, setPercent] = useState<number | null>(null);
  const [hadClean, setHadClean] = useState(Boolean(video.denoise));
  const running = useRef<AbortController | null>(null);

  useEffect(() => () => running.current?.abort(), []);

  const start = async () => {
    if (running.current) return;
    const controller = new AbortController();
    running.current = controller;
    setPercent(0);
    try {
      const file = await resolveMedia(designId, video);
      if (!file) throw new Error("missing");
      const clean = await ensureDenoised(
        designId,
        video.mediaId,
        file,
        setPercent,
        controller.signal,
      );
      if (controller.signal.aborted) return;
      if (clean) {
        setHadClean(true);
        trackEvent("studio_denoise_applied");
        onChange({ denoise: true });
      } else toast.warning(t("features.studio.denoise.noSound"));
    } catch (error) {
      if (!controller.signal.aborted) {
        captureError(error);
        toast.error(t("features.studio.denoise.failed"));
      }
    } finally {
      running.current = null;
      setPercent(null);
    }
  };

  let state: DenoiseState = "off";
  if (percent !== null) state = "working";
  else if (video.denoise) state = "on";

  const hasClean = hadClean || Boolean(video.denoise);

  return {
    /** Whether this browser can do it at all; where it cannot, the control is left out. */
    available: canDenoise() && video.hasAudio,
    state,
    /** 0 to 100 while the clean sound is being made, `null` otherwise. */
    percent,
    /** Whether a clean version is already available on this device for instant A/B comparison. */
    hasClean,
    enabled: Boolean(video.denoise),
    start: () => void start(),
    cancel: () => running.current?.abort(),
    setEnabled: (denoise: boolean) => {
      trackEvent(`studio_denoise_compare:${denoise ? "clean" : "original"}`);
      onChange({ denoise });
    },
    /** Back to the sound as recorded; the clean sound stays on the device for the next time. */
    remove: () => onChange({ denoise: false }),
  };
}
