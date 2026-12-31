import { ALL_FORMATS, BlobSource, CustomSource, Input } from "mediabunny";

import { streamBytes, type MediaFile } from "../storage/media-file";

/** What reading ahead may hold in memory for one open video of the app's files. */
const NATIVE_CACHE = 16 * 1024 * 1024;

/**
 * Every read of the app's files is a request, which costs far more than a read of a `Blob`; so, like over a network,
 * reading on through a video asks for more and more at once.
 */
const sourceOf = (file: MediaFile) =>
  file instanceof Blob
    ? new BlobSource(file)
    : new CustomSource({
        getSize: () => file.size,
        read: (start, end) => streamBytes(file, start, end),
        prefetchProfile: "network",
        maxCacheSize: NATIVE_CACHE,
      });

/** Opens a video kept on the device (or a `File` from the picker); it is read in pieces, never whole. */
export const openVideo = (file: MediaFile) =>
  new Input({ source: sourceOf(file), formats: ALL_FORMATS });
