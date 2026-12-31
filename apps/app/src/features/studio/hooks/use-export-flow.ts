import { useState } from "react";

import type { Design } from "../model/design";
import type { DesignDocument } from "../model/document";
import { isExportFps, type ExportFps } from "../model/export-capability";
import {
  rememberExportQuality,
  storedExportQuality,
} from "../services/export-quality-pref";
import { keepPreferences } from "../services/settings-sync";
import { exportGate, firstSeconds } from "../model/export-gate";
import { countExport, exportsToday } from "../services/export-count";
import { useExportLimits } from "./use-export-limits";
import { useExportCapabilities } from "./use-export-capabilities";
import { useVideoExport } from "./use-video-export";

/** Everything the editor needs to make a video of its design: the panel, the choices and the export itself. */
export function useExportFlow(design: Design, document: DesignDocument) {
  const [made, setMade] = useState(exportsToday);
  const videoExport = useVideoExport(() => {
    countExport();
    setMade(exportsToday());
  });
  const [open, setOpen] = useState(false);
  const plan = useExportLimits(open);
  const gate = exportGate(plan.limits, document.duration, made);
  const [quality, setQuality] = useState(storedExportQuality);
  const [fps, setFps] = useState<ExportFps>(() =>
    isExportFps(document.fps) ? document.fps : 30,
  );
  const { capabilities } = useExportCapabilities(
    open,
    design.width,
    design.height,
  );

  return {
    videoExport,
    open,
    setOpen,
    /** Opens the panel on the suggested settings; the user starts the video from there. */
    begin: () => {
      // Another day, or another tab, may have changed the count since the editor opened.
      setMade(exportsToday());
      setOpen(true);
    },
    gate,
    plan,
    quality,
    changeQuality: (next: typeof quality) => {
      rememberExportQuality(next);
      keepPreferences();
      setQuality(next);
    },
    fps,
    setFps,
    capabilities,
    start: () => {
      if (gate.spent) return;
      void videoExport.start({
        designId: design.uuid,
        title: design.title,
        width: design.width,
        height: design.height,
        document:
          gate.cutTo === null ? document : firstSeconds(document, gate.cutTo),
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
