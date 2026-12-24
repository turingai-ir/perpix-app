import { useSyncExternalStore } from "react";

/**
 * How far the export is, kept outside React's state: it changes up to a hundred times per video, and only what
 * shows it should be drawn again, not the whole editor.
 */
export interface ExportProgress {
  /** 0 to 100 while a video is being made, `null` when none is. */
  get: () => number | null;
  set: (percent: number | null) => void;
  subscribe: (listener: () => void) => () => void;
}

export function createExportProgress(): ExportProgress {
  const listeners = new Set<() => void>();
  let current: number | null = null;
  return {
    get: () => current,
    set: (percent) => {
      if (percent === current) return;
      current = percent;
      for (const listener of listeners) listener();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export function useExportPercent(progress: ExportProgress): number | null {
  return useSyncExternalStore(progress.subscribe, progress.get);
}
