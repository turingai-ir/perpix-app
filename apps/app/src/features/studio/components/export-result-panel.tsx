import { useEffect, useMemo, useState } from "react";
import { DownloadSimpleIcon, ShareNetworkIcon } from "@phosphor-icons/react";

import { Button } from "@perpix/ui/components/button";
import { useAppTranslate } from "@/shared/hooks";
import type { ExportedVideo } from "../hooks/use-video-export";
import {
  downloadBlob,
  shareFile,
  shareableFile,
} from "../services/deliver-export";
import { ResponsivePanel } from "./responsive-panel";

interface ExportResultPanelProps {
  video: ExportedVideo | null;
  onClose: () => void;
}

/** The finished video, to watch before it leaves, and the ways to keep it: the share sheet (social apps) and a download. */
export function ExportResultPanel({ video, onClose }: ExportResultPanelProps) {
  const { t } = useAppTranslate();
  const [url, setUrl] = useState<string | null>(null);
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
          {file ? (
            <Button
              variant="tinted"
              className="flex-1 gap-2"
              onClick={() => void shareFile(file)}
            >
              <ShareNetworkIcon aria-hidden />
              {t("features.studio.export.share")}
            </Button>
          ) : null}
          <Button
            variant={file ? "glass" : "tinted"}
            className="flex-1 gap-2"
            onClick={() => video && downloadBlob(video.blob, video.name)}
          >
            <DownloadSimpleIcon aria-hidden />
            {t("features.studio.export.save")}
          </Button>
        </div>
      }
    >
      {url ? (
        <video
          src={url}
          controls
          playsInline
          data-testid="export-preview"
          className="mx-auto block max-h-[50dvh] max-w-full rounded-control"
        />
      ) : null}
    </ResponsivePanel>
  );
}
