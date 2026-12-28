import { useRef, useState } from "react";
import { SmartphoneIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { toast } from "@perpix/ui/components/toast";
import { useAppTranslate } from "@/shared/hooks";
import { trackEvent } from "@/shared/lib/analytics";
import { ResponsivePanel } from "../../components/responsive-panel";
import {
  importGalleryVideo,
  importLocalVideo,
} from "../../services/video-media";
import { RecordButton } from "../../recorder/record-button";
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

  const add = async (
    load: () => Promise<VideoFacts>,
    fromRecorder = false,
  ) => {
    setBusy(true);
    try {
      const facts = await load();
      onCreate(createVideoObject(facts, canvas, timing));
      if (!facts.kept) toast.warning(t("features.studio.video.notKept"));
      else if (fromRecorder) {
        trackEvent("studio_recorder_used");
        toast.info(t("features.studio.recorder.smartTrimHint"));
      }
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
      title={t("features.studio.editor.addVideo")}
      description={busy ? t("features.studio.video.preparing") : undefined}
      closeLabel={t("features.studio.close")}
      footer={
        <Button
          variant="subtle"
          disabled={busy}
          onClick={() => onOpenChange(false)}
        >
          {t("features.studio.close")}
        </Button>
      }
    >
      <div className="flex flex-col gap-block" aria-busy={busy}>
        <Button
          variant="tinted"
          disabled={busy}
          onClick={() => picker.current?.click()}
        >
          <SmartphoneIcon aria-hidden />
          {t("features.studio.video.fromDevice")}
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
        <RecordButton
          disabled={busy}
          onRecorded={(file) =>
            void add(() => importLocalVideo(designId, file), true)
          }
        />
        <h3 className="text-body font-medium">
          {t("features.studio.video.fromGallery")}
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
