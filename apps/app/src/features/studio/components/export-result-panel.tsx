import { useEffect, useMemo, useState } from "react";
import { DownloadIcon, ShareIcon } from "@animateicons/react/lucide";

import { Button } from "@perpix/ui/components/button";
import { toast } from "@perpix/ui/components/toast";
import { useAppTranslate } from "@/shared/hooks";
import { trackEvent } from "@/shared/lib/analytics";
import type { FileDelivery } from "@/shared/platform";
import type { ExportedVideo } from "../hooks/use-video-export";
import { COARSE_POINTER } from "../model/pointer";
import { saveFile, shareFile, shareableFile } from "../services/deliver-export";
import { ResponsivePanel } from "./responsive-panel";

interface ExportResultPanelProps {
  video: ExportedVideo | null;
  onClose: () => void;
}

/** The finished video, to watch before it leaves, and the ways to keep it: the share sheet (social apps) and a download. */
export function ExportResultPanel({ video, onClose }: ExportResultPanelProps) {
  const { t } = useAppTranslate();
  const [url, setUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // A tap on Share is what lets the browser open its sheet, so the file is made ready before the tap.
  const file = useMemo(
    () => (video ? shareableFile(video.blob, video.name) : null),
    [video],
  );

  useEffect(() => {
    if (!video) return setUrl(null);
    const next = URL.createObjectURL(video.blob);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [video]);

  /** Once the video left, the panel has done its job; it stays only for a second try. */
  const deliver = async (kind: "save" | "share", work: () => Promise<FileDelivery>) => {
    setBusy(true);
    try {
      const delivery = await work();
      if (delivery === "saved") {
        toast.success(t("features.studio.export.saved"));
      }
      if (delivery !== "cancelled") {
        trackEvent(`studio_export_${kind}`);
        onClose();
      }
    } catch {
      toast.error(t("features.studio.export.deliverFailed"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ResponsivePanel
      open={video !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={t("features.studio.export.ready")}
      description={t("features.studio.export.readyHint")}
      closeLabel={t("features.studio.close")}
      footer={
        <div className="flex w-full flex-col gap-2 sm:flex-row-reverse">
          <Button
            variant="tinted"
            className="gap-2 sm:flex-1"
            disabled={busy}
            onClick={() =>
              video &&
              void deliver("save", () => saveFile(video.blob, video.name))
            }
          >
            <DownloadIcon aria-hidden />
            {t(
              COARSE_POINTER
                ? "features.studio.export.save"
                : "features.studio.export.download",
            )}
          </Button>
          {file ? (
            <Button
              variant="glass"
              className="gap-2 sm:flex-1"
              disabled={busy}
              onClick={() => void deliver("share", () => shareFile(file))}
            >
              <ShareIcon aria-hidden />
              {t("features.studio.export.share")}
            </Button>
          ) : null}
        </div>
      }
    >
      {url ? (
        <video
          src={url}
          preload="auto"
          // Android's WebView shows no picture before the video starts, unless it was moved to a moment.
          onLoadedMetadata={(event) => {
            event.currentTarget.currentTime = 0.001;
          }}
          controls
          playsInline
          data-testid="export-preview"
          className="mx-auto block max-h-[50dvh] max-w-full rounded-control"
        />
      ) : null}
    </ResponsivePanel>
  );
}
