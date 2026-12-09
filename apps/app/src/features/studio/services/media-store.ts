import { createWorkerPort } from "@/shared/lib/worker";
import { writeFileFromPage } from "../storage/opfs";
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

/** Files of this visit, by design and media id: what could not be kept in OPFS is still here until a reload. */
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
 * Keeps `file` on the device for the design. A worker's sync access handle is tried first (every browser with
 * OPFS has it, iOS Safari from 15.2), then `createWritable` from the page. A browser that can do neither (a
 * private window, Firefox's private mode, a broken OPFS) keeps the file only for this visit: the answer is false,
 * and the user picks it again next time.
 */
export async function saveMedia(
  designId: string,
  name: string,
  file: Blob,
): Promise<boolean> {
  memory.set(mediaKey(designId, name), file);
  return saveFile(designId, "media", name, file);
}

/** Writes `file` to the design's folder of `kind`; see `saveMedia` for what the answer means. */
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
