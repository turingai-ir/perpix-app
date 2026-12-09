import { useState } from "react";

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
  const capabilities = useExportCapabilities(open, design.width, design.height);

  return {
    videoExport,
    open,
    setOpen,
    quality,
    changeQuality: (next: typeof quality) => {
      rememberExportQuality(next);
      setQuality(next);
    },
    fps,
    setFps,
    capabilities,
    start: () =>
      void videoExport.start({
        designId: design.uuid,
        title: design.title,
        width: design.width,
        height: design.height,
        document,
        quality,
        fps,
      }),
    cancel: () => {
      videoExport.cancel();
      setOpen(false);
    },
  };
}
