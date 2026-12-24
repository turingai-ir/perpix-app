import { startTransition, useEffect, useState } from "react";

import type { EncodingSpeeds } from "../model/export-capability";
import { freeStorage, probeDevice } from "../services/export-probe";

/**
 * What this device can export of a design of `width` by `height`, measured when the export panel opens: how fast
 * it encodes each quality and how much room it has. `capabilities` is null until it is known, and where it could
 * not be measured (the export is then tried as it is, and says if it cannot); `settled` tells the two apart.
 */
export function useExportCapabilities(
  open: boolean,
  width: number,
  height: number,
) {
  const [state, setState] = useState<{
    speeds: EncodingSpeeds;
    freeBytes: number;
  } | null>(null);
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    if (!open) return;
    let current = true;
    // The answer draws the whole editor: in slices, never in one long task.
    Promise.all([probeDevice(width, height), freeStorage()])
      .then(([speeds, freeBytes]) => {
        if (current) startTransition(() => setState({ speeds, freeBytes }));
      })
      .catch(() => {})
      .finally(() => {
        if (current) startTransition(() => setSettled(true));
      });
    return () => {
      current = false;
    };
  }, [open, width, height]);

  return { capabilities: state, settled };
}
