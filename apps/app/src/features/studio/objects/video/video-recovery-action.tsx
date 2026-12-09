import { useRef, useState } from "react";
import {
  RotateCwIcon,
  UploadIcon,
  TriangleAlertIcon,
} from "@animateicons/react/lucide";

import { toast } from "@perpix/ui/components/toast";
import { useAppTranslate } from "@/shared/hooks";
import { DockAction } from "../../components/dock-action";
import type { CanvasSize } from "../base";
import { relinkLocalVideo, resolveMedia } from "../../services/video-media";
import { useMediaStatus } from "./use-media-status";
import { VIDEO_ACCEPT, videoErrorKey } from "./video-errors";
import { createVideoObject, type VideoObject } from "./video-model";

interface VideoRecoveryActionProps {
  designId: string;
  video: VideoObject;
  canvas: CanvasSize;
  onSwap: (oldId: string, next: VideoObject) => void;
}

/** Shows a 1-tap relink/retry/warning dock action only when the active video cannot play on this device. */
export function VideoRecoveryAction({
  designId,
  video,
  canvas,
  onSwap,
}: VideoRecoveryActionProps) {
  const { t } = useAppTranslate();
  const status = useMediaStatus(designId, video.mediaId);
  const picker = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const relink = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const result = await relinkLocalVideo(designId, video, file);
      if (result.kind === "relinked") {
        if (!result.kept) toast.warning(t("features.studio.video.notKept"));
        return;
      }
      onSwap(
        video.id,
        createVideoObject(result.facts, canvas, {
          start: video.start,
          duration: video.duration,
        }),
      );
      if (!result.facts.kept) toast.warning(t("features.studio.video.notKept"));
    } catch (error) {
      toast.error(t(videoErrorKey(error)));
    } finally {
      setBusy(false);
    }
  };

  if (status === "missing" && video.source.kind === "local") {
    return (
      <>
        <DockAction
          variant="tinted"
          icon={<UploadIcon aria-hidden />}
          label={t("features.studio.video.relink")}
          disabled={busy}
          onClick={() => picker.current?.click()}
        />
        <input
          ref={picker}
          type="file"
          accept={VIDEO_ACCEPT}
          hidden
          data-testid="video-relink-input"
          onChange={(event) => {
            void relink(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
      </>
    );
  }

  if (status === "missing" && video.source.kind === "gallery") {
    return (
      <DockAction
        variant="tinted"
        icon={<RotateCwIcon aria-hidden />}
        label={t("features.studio.video.retry")}
        aria-label={t("features.studio.video.retry")}
        onClick={() => void resolveMedia(designId, video).catch(() => {})}
      />
    );
  }

  if (status === "unsupported") {
    return (
      <DockAction
        icon={<TriangleAlertIcon aria-hidden className="text-warning" />}
        label={t("features.studio.video.cannotPlayShort")}
        aria-label={t("features.studio.video.cannotPlay")}
        onClick={() => toast.error(t("features.studio.video.cannotPlay"))}
      />
    );
  }

  return null;
}
