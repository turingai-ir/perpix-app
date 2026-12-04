import { useRef, useState } from "react";
import {
  ArrowClockwiseIcon,
  FileArrowUpIcon,
  SpeakerHighIcon,
  SpeakerSlashIcon,
  WarningIcon,
} from "@phosphor-icons/react";

import { ToolbarButton, ToolbarGroup } from "@perpix/ui/components/toolbar";
import { toast } from "@perpix/ui/components/toast";
import { useAppTranslate } from "@/shared/hooks";
import { relinkLocalVideo, resolveMedia } from "../../services/video-media";
import type { PropertiesProps } from "../base";
import { VIDEO_ACCEPT, videoErrorKey } from "./video-errors";
import type { VideoObject } from "./video-model";
import { useMediaStatus } from "./use-media-status";

/** A video's own controls: its sound, and getting its file back when this device no longer has it. */
export function VideoProperties({
  designId,
  object,
  onChange,
}: PropertiesProps<VideoObject>) {
  const { t } = useAppTranslate();
  const status = useMediaStatus(designId, object.mediaId);
  const picker = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const muted = object.volume === 0;

  const relink = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const kept = await relinkLocalVideo(designId, object, file);
      if (!kept) toast.warning(t("features.studioV2.video.notKept"));
    } catch (error) {
      toast.error(t(videoErrorKey(error)));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolbarGroup aria-label={t("features.studioV2.video.label")}>
      {status === "missing" && object.source.kind === "local" ? (
        <>
          <ToolbarButton
            disabled={busy}
            onClick={() => picker.current?.click()}
          >
            <FileArrowUpIcon aria-hidden />
            {t("features.studioV2.video.relink")}
          </ToolbarButton>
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
      ) : null}
      {status === "missing" && object.source.kind === "gallery" ? (
        <ToolbarButton
          aria-label={t("features.studioV2.video.retry")}
          onClick={() => void resolveMedia(designId, object).catch(() => {})}
        >
          <ArrowClockwiseIcon aria-hidden />
        </ToolbarButton>
      ) : null}
      {status === "unsupported" ? (
        <ToolbarButton
          aria-label={t("features.studioV2.video.cannotPlay")}
          onClick={() => toast.error(t("features.studioV2.video.cannotPlay"))}
        >
          <WarningIcon aria-hidden className="text-warning" />
        </ToolbarButton>
      ) : null}
      {object.hasAudio ? (
        <ToolbarButton
          aria-pressed={muted}
          aria-label={t("features.studioV2.video.mute")}
          onClick={() => onChange({ volume: muted ? 1 : 0 })}
        >
          {muted ? (
            <SpeakerSlashIcon aria-hidden />
          ) : (
            <SpeakerHighIcon aria-hidden />
          )}
        </ToolbarButton>
      ) : null}
    </ToolbarGroup>
  );
}
