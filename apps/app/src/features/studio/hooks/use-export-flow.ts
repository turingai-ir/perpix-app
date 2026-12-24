import { startTransition, useState } from "react";

import type { Design } from "../model/design";
import type { DesignDocument } from "../model/document";
import { isExportFps, type ExportFps } from "../model/export-capability";
import {
  rememberExportQuality,
  storedExportQuality,
} from "../services/export-quality-pref";
import { useExportCapabilities } from "./use-export-capabilities";
import { useVideoExport } from "./use-video-export";

/** Everything the editor needs to make a video of its design: the panel, the choices and the export itself. */
export function useExportFlow(design: Design, document: DesignDocument) {
  const videoExport = useVideoExport();
  const [open, setOpen] = useState(false);
  const [quality, setQuality] = useState(storedExportQuality);
  const [fps, setFps] = useState<ExportFps>(() =>
    isExportFps(document.fps) ? document.fps : 30,
  );
  // Asked for by the export button: it starts by itself once the device was measured.
  const [autoStart, setAutoStart] = useState(false);
  const { capabilities, settled } = useExportCapabilities(
    open,
    design.width,
    design.height,
  );

  return {
    videoExport,
    open,
    setOpen,
    /** Opens the panel and makes the video with the suggested settings; one already being made is only shown. */
    begin: () => {
      setAutoStart(videoExport.progress.get() === null);
      setOpen(true);
    },
    autoStart,
    quality,
    changeQuality: (next: typeof quality) => {
      rememberExportQuality(next);
      setQuality(next);
    },
    fps,
    setFps,
    capabilities,
    capabilitiesSettled: settled,
    start: () => {
      // Not urgent, and it draws the whole editor: in slices, never in one long task.
      startTransition(() => setAutoStart(false));
      void videoExport.start({
        designId: design.uuid,
        title: design.title,
        width: design.width,
        height: design.height,
        document,
        quality,
        fps,
      });
    },
    cancel: () => {
      videoExport.cancel();
      setOpen(false);
    },
  };
}
