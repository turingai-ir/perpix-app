import type { MediaFile } from "../services/media-file";
import { useEffect, useRef, useState } from "react";
import { toast } from "@perpix/ui/components/toast";

import { captureError } from "@/shared/lib/observability";
import { useAppTranslate } from "@/shared/hooks";
import type { DesignDocument } from "../model/document";
import { guardExport } from "../services/export-guard";
import { studioFontsOf, userFontsOf } from "../objects/caption/caption-fonts";
import { loadStudioFontData } from "../objects/caption/studio-fonts";
import { ensureDenoised, loadDenoised } from "../services/denoise-media";
import { loadFontData } from "../storage/font-library";
import { resolveMedia } from "../services/video-media";
import {
  exportDesignVideo,
  type VideoExport,
} from "../services/video-exporter";
import type { ExportQuality } from "../model/export-quality";
import type { ExportFormat } from "../workers/export-api";
import { createExportProgress } from "./use-export-progress";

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
): Promise<{
  media: Record<string, MediaFile>;
  sound: Record<string, MediaFile>;
  fonts: Record<string, ArrayBuffer>;
}> {
  const media: Record<string, MediaFile> = {};
  for (const object of document.objects) {
    if (object.kind !== "video" || media[object.mediaId]) continue;
    const file = await resolveMedia(designId, object).catch(() => null);
    if (!file) throw new MediaMissing();
    media[object.mediaId] = file;
  }
  // The clean sound of the videos that ask for it, made now if the device does not have it; a sound that cannot be
  // made leaves the video as recorded.
  const sound: Record<string, MediaFile> = {};
  for (const object of document.objects) {
    if (object.kind !== "video" || !object.denoise || sound[object.mediaId]) {
      continue;
    }
    const clean =
      (await loadDenoised(designId, object.mediaId).catch(() => null)) ??
      (await ensureDenoised(
        designId,
        object.mediaId,
        media[object.mediaId]!,
      ).catch((error: unknown) => {
        captureError(error);
        return null;
      }));
    if (clean) sound[object.mediaId] = clean;
  }
  // The fonts the user brought and Studio's built-in sample fonts that the captions use.
  const fonts: Record<string, ArrayBuffer> = {};
  for (const family of userFontsOf(document.objects)) {
    const data = await loadFontData(family);
    if (data) fonts[family] = data;
  }
  for (const family of studioFontsOf(document.objects)) {
    const data = await loadStudioFontData(family);
    if (data) fonts[family] = data;
  }
  return { media, sound, fonts };
}

interface Source {
  quality: ExportQuality;
  fps?: number;
  designId: string;
  title: string;
  width: number;
  height: number;
  document: DesignDocument;
}

/** The finished video: what the user previews, saves and shares. */
export interface ExportedVideo {
  blob: Blob;
  name: string;
}

const extensionOf = (format: ExportFormat) => format;

/**
 * Exports the design as a video, in a worker, and tells how far it is through `progress`. Leaving the editor
 * ends an export that is still running.
 */
export function useVideoExport(onMade?: () => void) {
  const { t } = useAppTranslate();
  const [progress] = useState(createExportProgress);
  const [result, setResult] = useState<ExportedVideo | null>(null);
  const running = useRef<VideoExport | null>(null);
  /** The export asked for last, from the tap on; cleared when it is cancelled before its worker has started. */
  const asked = useRef<symbol | null>(null);
  /** The export stopped last: one that finishes at that very moment is not shown. */
  const stopped = useRef<symbol | null>(null);

  useEffect(() => () => running.current?.cancel(), []);

  /** A browser that cannot encode mp4 (no H.264) is given webm instead, once. */
  const start = async (
    source: Source,
    format: ExportFormat = "mp4",
  ): Promise<void> => {
    if (asked.current) return;
    const mine = Symbol("export");
    asked.current = mine;
    // Shown from the tap on: getting the files ready, clean sound included, can take a while.
    progress.set(0);
    const giveUp = () => {
      asked.current = null;
      progress.set(null);
    };
    let collected: Awaited<ReturnType<typeof collectMedia>>;
    try {
      collected = await collectMedia(source.designId, source.document);
    } catch (error) {
      if (asked.current !== mine) return;
      giveUp();
      // A video this device no longer has is expected; anything else is a fault.
      if (!(error instanceof MediaMissing)) captureError(error);
      toast.error(t("features.studio.video.missingForExport"));
      return;
    }
    if (asked.current !== mine) return;
    const job = exportDesignVideo(
      {
        document: source.document,
        width: source.width,
        height: source.height,
        format,
        quality: source.quality,
        fps: source.fps,
        media: collected.media,
        sound: collected.sound,
        fonts: collected.fonts,
      },
      progress.set,
    );
    running.current = job;
    const release = guardExport();
    try {
      const { blob, silent } = await job.result;
      if (stopped.current === mine) return;
      onMade?.();
      setResult({ blob, name: `${source.title}.${extensionOf(format)}` });
      if (silent) toast.warning(t("features.studio.video.exportSilent"));
    } catch (error) {
      const name = error instanceof Error ? error.name : "";
      if (name === "ExportUnsupported" && format === "mp4") {
        running.current = null;
        giveUp();
        return await start(source, "webm");
      }
      if (name === "ExportUnsupported") {
        toast.error(t("features.studio.export.unsupported"));
      } else if (name !== "ExportCancelled") {
        captureError(error);
        toast.error(t("features.studio.export.failed"));
      }
    } finally {
      release();
      running.current = null;
      giveUp();
    }
  };

  return {
    progress,
    result,
    dismissResult: () => setResult(null),
    start,
    cancel: () => {
      stopped.current = asked.current;
      if (running.current) return running.current.cancel();
      asked.current = null;
      progress.set(null);
    },
  };
}
