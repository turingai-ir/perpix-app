import { useRef, useState } from "react";
import {
  ArrowClockwiseIcon,
  ArrowsOutCardinalIcon,
  ClosedCaptioningIcon,
  FileArrowUpIcon,
  SpeakerHighIcon,
  SpeakerSlashIcon,
  WarningIcon,
} from "@phosphor-icons/react";

import { ToolbarButton, ToolbarGroup } from "@perpix/ui/components/toolbar";
import { toast } from "@perpix/ui/components/toast";
import { useAppTranslate } from "@/shared/hooks";
import { captionsOfVideo } from "../../model/caption-link";
import { AutoCaptionPanel } from "../caption/auto-caption-button";
import { relinkLocalVideo, resolveMedia } from "../../services/video-media";
import type { PropertiesProps } from "../base";
import { VIDEO_ACCEPT, videoErrorKey } from "./video-errors";
import { createVideoObject, type VideoObject } from "./video-model";
import { useMediaStatus } from "./use-media-status";

/** A video's own controls: its sound, and getting its file back when this device no longer has it. */
export function VideoProperties({
  designId,
  object,
  onChange,
  canvas,
  objects,
  onAdd,
  onSwap,
  moving,
  onToggleMove,
}: PropertiesProps<VideoObject>) {
  const { t } = useAppTranslate();
  const status = useMediaStatus(designId, object.mediaId);
  const captioned = captionsOfVideo(objects, object.id).length > 0;
  const picker = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [captioning, setCaptioning] = useState(false);
  const muted = object.volume === 0;

  const relink = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const result = await relinkLocalVideo(designId, object, file);
      if (result.kind === "relinked") {
        if (!result.kept) toast.warning(t("features.studio.video.notKept"));
        return;
      }
      onSwap(
        createVideoObject(result.facts, canvas, {
          start: object.start,
          duration: object.duration,
        }),
      );
      if (!result.facts.kept) toast.warning(t("features.studio.video.notKept"));
    } catch (error) {
      toast.error(t(videoErrorKey(error)));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ToolbarGroup aria-label={t("features.studio.video.label")}>
      {status === "missing" && object.source.kind === "local" ? (
        <>
          <ToolbarButton
            size="default"
            className="gap-1.5"
            disabled={busy}
            onClick={() => picker.current?.click()}
          >
            <FileArrowUpIcon aria-hidden />
            {t("features.studio.video.relink")}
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
          aria-label={t("features.studio.video.retry")}
          onClick={() => void resolveMedia(designId, object).catch(() => {})}
        >
          <ArrowClockwiseIcon aria-hidden />
        </ToolbarButton>
      ) : null}
      {status === "unsupported" ? (
        <ToolbarButton
          aria-label={t("features.studio.video.cannotPlay")}
          onClick={() => toast.error(t("features.studio.video.cannotPlay"))}
        >
          <WarningIcon aria-hidden className="text-warning" />
        </ToolbarButton>
      ) : null}
      {/* Once the video has its caption, the caption's own button takes this one's place. */}
      {object.hasAudio && !captioned ? (
        <>
          <ToolbarButton
            size="default"
            variant="tinted"
            className="gap-1.5"
            onClick={() => setCaptioning(true)}
          >
            <ClosedCaptioningIcon aria-hidden />
            {t("features.studio.caption.auto")}
          </ToolbarButton>
          <AutoCaptionPanel
            video={object}
            designId={designId}
            canvas={canvas}
            objects={objects}
            open={captioning}
            onOpenChange={setCaptioning}
            onAdd={onAdd}
          />
        </>
      ) : null}
      <ToolbarButton
        aria-pressed={moving}
        aria-label={t("features.studio.video.move")}
        onClick={onToggleMove}
      >
        <ArrowsOutCardinalIcon aria-hidden />
      </ToolbarButton>
      {object.hasAudio ? (
        <ToolbarButton
          aria-pressed={muted}
          aria-label={t("features.studio.video.mute")}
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
