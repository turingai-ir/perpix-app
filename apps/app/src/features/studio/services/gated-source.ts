import { ALL_FORMATS, CustomSource, Input } from "mediabunny";

import type { WorkGate } from "../model/work-gate";

/** Reads `blob` in pieces, each one only once `gate` is open. */
export const gatedReader = (blob: Blob, gate: WorkGate) => ({
  getSize: () => blob.size,
  read: async (start: number, end: number) => {
    await gate.wait();
    return new Uint8Array(await blob.slice(start, end).arrayBuffer());
  },
});

/**
 * Opens a video whose reading waits while `gate` is paused. Work driven by the input (a conversion) then runs
 * dry and stands still, and goes on from there when the gate opens; nothing done is lost.
 */
export const openGatedVideo = (blob: Blob, gate: WorkGate) =>
  new Input({
    source: new CustomSource({
      ...gatedReader(blob, gate),
      prefetchProfile: "fileSystem",
    }),
    formats: ALL_FORMATS,
  });
