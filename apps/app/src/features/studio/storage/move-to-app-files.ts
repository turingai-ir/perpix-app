import { captureError } from "@/shared/lib/observability";
import { canWriteNativeMedia } from "@/shared/platform";
import { findNative, removeNative, writeNative } from "./native-media";
import { listAllFiles, readFile, removeFile } from "./opfs";
import { fingerprintVideo } from "../services/fingerprint-video";
import { isMediaInUse } from "../services/video-media";

/** The videos kept in OPFS, as [design id, media id]. */
const videosInOpfs = async (): Promise<[string, string][]> =>
  (await listAllFiles()).flatMap((path) => {
    // As `designs/<id>/<kind>/<file>`.
    const [, designId, kind, name, ...rest] = path.split("/");
    return designId && kind === "media" && name && rest.length === 0
      ? [[designId, name] as [string, string]]
      : [];
  });

const isFull = (error: unknown) =>
  error instanceof DOMException && error.name === "QuotaExceededError";

/** Copies one video, and lets the old copy go only once the new one is proven to hold the same bytes. */
async function moveOne(designId: string, mediaId: string) {
  if (isMediaInUse(designId, mediaId)) return;
  const old = await readFile(designId, "media", mediaId);
  if (!old || old.size === 0) return;
  const before = await findNative(designId, mediaId);
  if (!before) await writeNative(designId, mediaId, old);
  const copy = before ?? (await findNative(designId, mediaId));
  const same =
    copy?.size === old.size &&
    (await fingerprintVideo(copy)) === (await fingerprintVideo(old));
  if (!same) {
    // A copy made just now that differs is broken; one that was there already is the newer video.
    if (!before) await removeNative(designId, mediaId);
    return;
  }
  // The editor may have opened the design meanwhile and be reading the old copy: it then goes next time.
  if (!isMediaInUse(designId, mediaId)) {
    await removeFile(designId, "media", mediaId);
  }
}

/**
 * Moves the videos that an earlier version of the Android app kept in the WebView's storage, which the phone may
 * empty, to the app's own files. One at a time, and it does nothing in a browser or once all have moved.
 */
export async function moveVideosToAppFiles(): Promise<void> {
  if (!canWriteNativeMedia()) return;
  try {
    for (const [designId, mediaId] of await videosInOpfs()) {
      await moveOne(designId, mediaId);
    }
  } catch (error) {
    // A full phone is no fault: the videos stay where they are and are tried again on a later visit.
    if (!isFull(error)) captureError(error);
  }
}
