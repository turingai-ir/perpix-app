import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";

import { useAppTranslate } from "@/shared/hooks";
import type { PickedCreateVideo } from "./use-create-video-design";

const FILE_ID = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i;

/**
 * The video a generated result was sent here with (`/studio?video=<file>`).
 * The address is cleaned first, so going back from the editor does not open the panel again.
 */
export function useStartVideo() {
  const { t } = useAppTranslate();
  const [params, setParams] = useSearchParams();
  const param = params.get("video");
  const [video, setVideo] = useState<PickedCreateVideo | null>(() =>
    param && FILE_ID.test(param)
      ? {
          kind: "gallery",
          fileId: param,
          name: t("features.studio.create.generatedVideoName"),
        }
      : null,
  );
  useEffect(() => {
    if (param === null) return;
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.delete("video");
        return next;
      },
      { replace: true },
    );
  }, [param, setParams]);

  return {
    startVideo: video,
    isReady: param === null,
    clearStartVideo: () => setVideo(null),
  };
}
