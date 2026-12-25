import { startTransition, useState } from "react";

import type { Design } from "../model/design";
import type { DesignDocument } from "../model/document";
import { isExportFps, type ExportFps } from "../model/export-capability";
import {
  rememberExportQuality,
  storedExportQuality,
} from "../services/export-quality-pref";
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
      // Another day, or another tab, may have changed the count since the editor opened.
      const count = exportsToday();
      setMade(count);
      const now = exportGate(plan.limits, document.duration, count);
      // What the plan holds back is said first: the video then starts when the user asks for it.
      setAutoStart(
        videoExport.progress.get() === null && !now.spent && now.cutTo === null,
      );
      setOpen(true);
    },
    autoStart,
    gate,
    plan,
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
      if (gate.spent) return;
      // Not urgent, and it draws the whole editor: in slices, never in one long task.
      startTransition(() => setAutoStart(false));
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
