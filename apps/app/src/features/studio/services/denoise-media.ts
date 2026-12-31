import type { MediaFile } from "../storage/media-file";
import { callback, createWorkerPort } from "@/shared/lib/worker";
import { readFile, removeFile } from "../storage/opfs";
import type { DenoiseApi } from "../workers/denoise-api";
import { createAudioFeedHost } from "./audio-feed-host";
import { mediaKey, saveFile } from "../storage/media-store";
import { ledger } from "./resource-ledger";

/** What this visit has made, by design and media id: a sound the browser could not keep is still here until a reload. */
const memory = new Map<string, Blob>();
const building = new Map<string, Promise<Blob | null>>();
let queue: Promise<unknown> = Promise.resolve();

/**
 * Whether the sound of a video can be made without noise here. The sound is read and written with WebCodecs and
 * run through WebAssembly in a worker, which every browser the studio supports has.
 */
export const canDenoise = (): boolean =>
  typeof Worker !== "undefined" &&
  typeof WebAssembly !== "undefined" &&
  typeof OffscreenCanvas !== "undefined";

/** The sound of a video without its noise, or null when it has not been made (or was let go by the browser). */
export async function loadDenoised(
  designId: string,
  mediaId: string,
): Promise<Blob | null> {
  const held = memory.get(mediaKey(designId, mediaId));
  if (held) return held;
  const file = await readFile(designId, "denoised", mediaId).catch(() => null);
  return file && file.size > 0 ? file : null;
}

/** Forgets the clean sound, for when the video it was made from is replaced. */
export async function dropDenoised(designId: string, mediaId: string) {
  memory.delete(mediaKey(designId, mediaId));
  await removeFile(designId, "denoised", mediaId).catch(() => {});
}

async function build(
  designId: string,
  mediaId: string,
  original: MediaFile,
  onProgress: (percent: number) => void,
  signal?: AbortSignal,
): Promise<Blob | null> {
  if (signal?.aborted) throw new DOMException("Cancelled", "AbortError");
  const port = createWorkerPort<DenoiseApi>(
    new Worker(new URL("../workers/denoise.worker.ts", import.meta.url), {
      type: "module",
    }),
  );
  const release = ledger.open("worker");
  const host = createAudioFeedHost({ [mediaId]: original });
  const stop = () => void port.api.cancel();
  signal?.addEventListener("abort", stop, { once: true });
  try {
    const made = await port.api.denoise(
      original,
      mediaId,
      callback(onProgress),
      callback(host),
    );
    if (!made) return null;
    const blob = new Blob([made.buffer], { type: made.mimeType });
    memory.set(mediaKey(designId, mediaId), blob);
    // A sound that cannot be kept is made again at the next visit; this visit has it.
    await saveFile(designId, "denoised", mediaId, blob).catch(() => false);
    return blob;
  } finally {
    signal?.removeEventListener("abort", stop);
    host.dispose();
    port.dispose();
    release();
  }
}

/**
 * Makes the sound of a video without its noise, one at a time (a second job would take the decoder from the
 * playback). Resolves to the sound, or null when it could not be made: there is no sound, or this browser cannot
 * encode one. Rejects when `signal` stops it.
 */
export function ensureDenoised(
  designId: string,
  mediaId: string,
  original: MediaFile,
  onProgress: (percent: number) => void = () => {},
  signal?: AbortSignal,
): Promise<Blob | null> {
  const key = mediaKey(designId, mediaId);
  const known = building.get(key);
  if (known) return known;
  const job = queue
    .then(() => loadDenoised(designId, mediaId))
    .then((existing) => {
      if (existing) {
        onProgress(100);
        return existing;
      }
      return build(designId, mediaId, original, onProgress, signal);
    })
    .finally(() => building.delete(key));
  queue = job.catch(() => {});
  building.set(key, job);
  return job;
}
