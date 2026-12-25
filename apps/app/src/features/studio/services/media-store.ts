import { captureError } from "@/shared/lib/observability";
import { createWorkerPort } from "@/shared/lib/worker";
import { removeNative, writeNative } from "../storage/native-media";
import { removeFile, writeFileFromPage } from "../storage/opfs";
import type { MediaStoreApi } from "../workers/media-store-api";
import { ledger } from "./resource-ledger";

/** There is not room on the device for a copy of the video. */
export class MediaStorageFull extends Error {
  constructor() {
    super("Not enough storage for the video");
    this.name = "MediaStorageFull";
  }
}

/** Room left over a video's size, for the rest of what the design keeps. */
const HEADROOM = 1.1;

/** Files that could not be kept on the device, by design and media id: they are here until a reload. */
export const memory = new Map<string, Blob>();

async function hasRoomFor(size: number): Promise<boolean> {
  // Older Safari (before 17) has no `estimate`; the write itself then says whether there was room.
  if (typeof navigator.storage?.estimate !== "function") return true;
  const { quota, usage } = await navigator.storage.estimate().catch(() => ({
    quota: undefined,
    usage: undefined,
  }));
  return quota === undefined || quota - (usage ?? 0) >= size * HEADROOM;
}

const isQuotaError = (error: unknown) =>
  error instanceof DOMException && error.name === "QuotaExceededError";

/**
 * Keeps our own copy of `file` for the design, and reads it from there from then on: the user may delete the file they
 * picked. In the Android app the copy goes to the app's own files, which only go with the app; the WebView may drop
 * its whole OPFS when the phone runs out of room. Elsewhere, and if that fails, it goes to OPFS (see `saveFile`).
 */
export async function saveMedia(
  designId: string,
  name: string,
  file: Blob,
): Promise<boolean> {
  const key = mediaKey(designId, name);
  memory.set(key, file);
  const kept =
    (await saveNative(designId, name, file)) ||
    (await saveFile(designId, "media", name, file));
  if (kept) memory.delete(key);
  return kept;
}

/** Whether the app's own files took it. The place not written to must not keep an older copy that is found first. */
async function saveNative(designId: string, name: string, file: Blob) {
  try {
    if (!(await writeNative(designId, name, file))) return false;
  } catch (error) {
    if (isQuotaError(error)) throw new MediaStorageFull();
    captureError(error);
    await removeNative(designId, name).catch(() => {});
    return false;
  }
  await removeFile(designId, "media", name).catch(() => {});
  return true;
}

/**
 * Writes `file` to the design's folder of `kind` in OPFS. A worker's sync access handle is tried first (every browser with
 * OPFS has it, iOS Safari from 15.2), then `createWritable` from the page. A browser that can do neither (a
 * private window, Firefox's private mode, a broken OPFS) keeps the file only for this visit: the answer is false,
 * and the user picks it again next time.
 */
export async function saveFile(
  designId: string,
  kind: "media" | "proxy" | "denoised",
  name: string,
  file: Blob,
): Promise<boolean> {
  if (!(await hasRoomFor(file.size))) throw new MediaStorageFull();
  // Safari wipes what a site keeps after a week without a visit unless it may keep it; ask, it costs nothing.
  void navigator.storage?.persist?.().catch(() => false);
  try {
    await saveInWorker(designId, name, file, kind);
    return true;
  } catch (error) {
    if (isQuotaError(error)) throw new MediaStorageFull();
  }
  try {
    await writeFileFromPage(designId, kind, name, file);
    return true;
  } catch (error) {
    if (isQuotaError(error)) throw new MediaStorageFull();
    return false;
  }
}

async function saveInWorker(
  designId: string,
  name: string,
  file: Blob,
  kind: "media" | "proxy" | "denoised",
) {
  if (typeof Worker === "undefined") throw new Error("No workers");
  const port = createWorkerPort<MediaStoreApi>(
    new Worker(new URL("../workers/media-store.worker.ts", import.meta.url), {
      type: "module",
    }),
  );
  const release = ledger.open("worker");
  try {
    await port.api.save(designId, name, file, kind);
  } finally {
    port.dispose();
    release();
  }
}

/** How a design's video is known in the caches of this visit. */
export const mediaKey = (designId: string, mediaId: string) =>
  `${designId}/${mediaId}`;
