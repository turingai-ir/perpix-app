import { ALL_FORMATS, BlobSource, Input } from "mediabunny";

/** Opens a video kept as a `Blob` (a `File` from OPFS or from the picker); it is read in pieces, never whole. */
export const openVideo = (blob: Blob) =>
  new Input({ source: new BlobSource(blob), formats: ALL_FORMATS });
