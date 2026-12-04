import { useEffect, useRef, useState } from "react";
import { toast } from "@perpix/ui/components/toast";

import { useAppTranslate } from "@/shared/hooks";
import type { DesignDocument } from "../model/document";
import { ledger } from "../services/resource-ledger";
import { resolveMedia } from "../services/video-media";
import {
  exportDesignVideo,
  type VideoExport,
} from "../services/video-exporter";
import type { ExportFormat } from "../workers/export-api";

/** A video of the design is not on this device, so the design cannot be made into a video yet. */
class MediaMissing extends Error {
  constructor() {
    super("A video of the design is missing on this device");
    this.name = "MediaMissing";
  }
}

/** Every video's file, by its `mediaId`, from this device's storage. */
async function collectMedia(
  designId: string,
  document: DesignDocument,
): Promise<Record<string, Blob>> {
  const media: Record<string, Blob> = {};
  for (const object of document.objects) {
    if (object.kind !== "video" || media[object.mediaId]) continue;
    const file = await resolveMedia(designId, object).catch(() => null);
    if (!file) throw new MediaMissing();
    media[object.mediaId] = file;
  }
  return media;
}

interface Source {
  designId: string;
  title: string;
  width: number;
  height: number;
  document: DesignDocument;
}

/** Hands `blob` to the browser as a download. */
const download = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const release = ledger.open("object-url");
  const link = Object.assign(document.createElement("a"), {
    href: url,
    download: name,
  });
  link.click();
  // The browser has taken what it needs once the click has been handled.
  setTimeout(() => {
    URL.revokeObjectURL(url);
    release();
  }, 0);
};

const extensionOf = (format: ExportFormat) => format;

/**
 * Exports the design as a video, in a worker: progress is a number from 0 to 100 while it runs and `null`
 * otherwise. Leaving the editor ends an export that is still running.
 */
export function useVideoExport() {
  const { t } = useAppTranslate();
  const [percent, setPercent] = useState<number | null>(null);
  const running = useRef<VideoExport | null>(null);

  useEffect(() => () => running.current?.cancel(), []);

  /** A browser that cannot encode mp4 (no H.264) is given webm instead, once. */
  const start = async (
    source: Source,
    format: ExportFormat = "mp4",
  ): Promise<void> => {
    if (running.current) return;
    let media: Record<string, Blob>;
    try {
      media = await collectMedia(source.designId, source.document);
    } catch {
      toast.error(t("features.studioV2.video.missingForExport"));
      return;
    }
    const job = exportDesignVideo(
      {
        document: source.document,
        width: source.width,
        height: source.height,
        format,
        media,
      },
      setPercent,
    );
    running.current = job;
    setPercent(0);
    try {
      const { blob, silent } = await job.result;
      download(blob, `${source.title}.${extensionOf(format)}`);
      if (silent) toast.warning(t("features.studioV2.video.exportSilent"));
    } catch (error) {
      const name = error instanceof Error ? error.name : "";
      if (name === "ExportUnsupported" && format === "mp4") {
        running.current = null;
        setPercent(null);
        return await start(source, "webm");
      }
      if (name === "ExportUnsupported") {
        toast.error(t("features.studioV2.export.unsupported"));
      } else if (name !== "ExportCancelled") {
        toast.error(t("features.studioV2.export.failed"));
      }
    } finally {
      running.current = null;
      setPercent(null);
    }
  };

  return { percent, start, cancel: () => running.current?.cancel() };
}
