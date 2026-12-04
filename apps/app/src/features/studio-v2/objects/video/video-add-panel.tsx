import { useRef, useState } from "react";
import { DeviceMobileIcon } from "@phosphor-icons/react";

import { Button } from "@perpix/ui/components/button";
import { toast } from "@perpix/ui/components/toast";
import { useAppTranslate } from "@/shared/hooks";
import { ResponsivePanel } from "../../components/responsive-panel";
import {
  importGalleryVideo,
  importLocalVideo,
} from "../../services/video-media";
import type { AddPanelProps } from "../base";
import { VIDEO_ACCEPT, videoErrorKey } from "./video-errors";
import { VideoGalleryList } from "./video-gallery-list";
import {
  createVideoObject,
  type VideoFacts,
  type VideoObject,
} from "./video-model";

/**
 * Adds a video from the user's device or from their gallery. One from the device is copied into this browser's
 * storage for the design and is never uploaded.
 */
export function VideoAddPanel({
  designId,
  open,
  onOpenChange,
  canvas,
  timing,
  onCreate,
}: AddPanelProps<VideoObject>) {
  const { t } = useAppTranslate();
  const picker = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const add = async (load: () => Promise<VideoFacts>) => {
    setBusy(true);
    try {
      const facts = await load();
      onCreate(createVideoObject(facts, canvas, timing));
      if (!facts.kept) toast.warning(t("features.studioV2.video.notKept"));
      onOpenChange(false);
    } catch (error) {
      toast.error(t(videoErrorKey(error)));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ResponsivePanel
      open={open}
      onOpenChange={(next) => !busy && onOpenChange(next)}
      title={t("features.studioV2.editor.addVideo")}
      description={busy ? t("features.studioV2.video.preparing") : undefined}
      closeLabel={t("features.studioV2.close")}
      footer={
        <Button
          variant="subtle"
          disabled={busy}
          onClick={() => onOpenChange(false)}
        >
          {t("features.studioV2.close")}
        </Button>
      }
    >
      <div className="flex flex-col gap-block" aria-busy={busy}>
        <Button disabled={busy} onClick={() => picker.current?.click()}>
          <DeviceMobileIcon aria-hidden />
          {t("features.studioV2.video.fromDevice")}
        </Button>
        <input
          ref={picker}
          type="file"
          accept={VIDEO_ACCEPT}
          hidden
          data-testid="video-file-input"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void add(() => importLocalVideo(designId, file));
          }}
        />
        <h3 className="text-sm font-medium">
          {t("features.studioV2.video.fromGallery")}
        </h3>
        <VideoGalleryList
          enabled={open}
          disabled={busy}
          onPick={(fileId, name) =>
            void add(() => importGalleryVideo(designId, fileId, name))
          }
        />
      </div>
    </ResponsivePanel>
  );
}
