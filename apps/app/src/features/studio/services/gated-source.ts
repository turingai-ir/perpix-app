import { ALL_FORMATS, CustomSource, Input } from "mediabunny";

import type { WorkGate } from "../model/work-gate";
import { readBytes, type MediaFile } from "../storage/media-file";

/** Reads `file` in pieces, each one only once `gate` is open. */
export const gatedReader = (file: MediaFile, gate: WorkGate) => ({
  getSize: () => file.size,
  read: async (start: number, end: number) => {
    await gate.wait();
    return new Uint8Array(await readBytes(file, start, end));
  },
});

/**
 * Opens a video whose reading waits while `gate` is paused. Work driven by the input (a conversion) then runs
 * dry and stands still, and goes on from there when the gate opens; nothing done is lost.
 */
export const openGatedVideo = (file: MediaFile, gate: WorkGate) =>
  new Input({
    source: new CustomSource({
      ...gatedReader(file, gate),
      prefetchProfile: file instanceof Blob ? "fileSystem" : "network",
    }),
    formats: ALL_FORMATS,
  });
