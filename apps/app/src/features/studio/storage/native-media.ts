import {
  canWriteNativeMedia,
  loadNativeMedia,
  type NativeMediaEntry,
} from "@/shared/platform";
import type { NativeFile } from "../services/media-file";

/**
 * Copies a video into the Android app's own files. False where there is no such place (every browser): it then
 * belongs in OPFS.
 */
export async function writeNative(
  designId: string,
  mediaId: string,
  file: Blob,
): Promise<boolean> {
  const library = canWriteNativeMedia() ? await loadNativeMedia() : null;
  if (!library) return false;
  await library.writeMedia(designId, mediaId, file);
  return true;
}

/** The app's files, of one design or of all; none in a browser. */
export async function listNative(
  designId?: string,
): Promise<NativeMediaEntry[]> {
  const library = await loadNativeMedia();
  return library ? library.listMedia(designId) : [];
}

export async function findNative(
  designId: string,
  mediaId: string,
): Promise<NativeFile | null> {
  const files = await listNative(designId);
  const found = files.find((file) => file.mediaId === mediaId);
  if (!found || found.size === 0) return null;
  const { origin } = window.location;
  return {
    url: `${origin}/_perpix_media_/${designId}/${mediaId}`,
    size: found.size,
  };
}

/** Removes one file, or every file of the design. */
export async function removeNative(designId: string, mediaId?: string) {
  await (await loadNativeMedia())?.removeMedia(designId, mediaId);
}

export async function purgeNative() {
  await (await loadNativeMedia())?.removeAllMedia();
}
