import { useRef, useState } from "react";
import {
  RotateCwIcon,
  MoveIcon,
  CaptionsIcon,
  UploadIcon,
  Volume2Icon,
  VolumeXIcon,
  TriangleAlertIcon,
} from "@animateicons/react/lucide";

import { ToolbarGroup } from "@perpix/ui/components/toolbar";
import { toast } from "@perpix/ui/components/toast";
import { useAppTranslate } from "@/shared/hooks";
import { DockAction } from "../../components/dock-action";
import { captionsOfVideo } from "../../model/caption-link";
import { AutoCaptionPanel } from "../caption/auto-caption-button";
import { relinkLocalVideo, resolveMedia } from "../../services/video-media";
import type { PropertiesProps } from "../base";
import { DenoiseAction } from "./denoise-action";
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
          <DockAction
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
      ) : null}
      {status === "missing" && object.source.kind === "gallery" ? (
        <DockAction
          icon={<RotateCwIcon aria-hidden />}
          label={t("features.studio.video.retry")}
          aria-label={t("features.studio.video.retry")}
          onClick={() => void resolveMedia(designId, object).catch(() => {})}
        />
      ) : null}
      {status === "unsupported" ? (
        <DockAction
          icon={<TriangleAlertIcon aria-hidden className="text-warning" />}
          label={t("features.studio.video.cannotPlay")}
          aria-label={t("features.studio.video.cannotPlay")}
          onClick={() => toast.error(t("features.studio.video.cannotPlay"))}
        />
      ) : null}
      {/* Once the video has its caption, the caption's own button takes this one's place. */}
      {object.hasAudio && !captioned ? (
        <>
          <DockAction
            variant="tinted"
            icon={<CaptionsIcon aria-hidden />}
            label={t("features.studio.caption.auto")}
            onClick={() => setCaptioning(true)}
          />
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
      <DockAction
        icon={<MoveIcon aria-hidden />}
        label={t("features.studio.video.moveShort")}
        variant={moving ? "tinted" : "plain"}
        aria-pressed={moving}
        aria-label={t("features.studio.video.move")}
        onClick={onToggleMove}
      />
      {object.hasAudio ? (
        <DockAction
          icon={
            muted ? <VolumeXIcon aria-hidden /> : <Volume2Icon aria-hidden />
          }
          label={t(
            muted
              ? "features.studio.video.soundOn"
              : "features.studio.video.mute",
          )}
          variant={muted ? "tinted" : "plain"}
          aria-pressed={muted}
          aria-label={t("features.studio.video.mute")}
          onClick={() => onChange({ volume: muted ? 1 : 0 })}
        />
      ) : null}
      <DenoiseAction designId={designId} video={object} onChange={onChange} />
    </ToolbarGroup>
  );
}
