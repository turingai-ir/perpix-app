import type { MediaFile } from "../storage/media-file";
import { captureError } from "@/shared/lib/observability";
import {
  decodeTrack,
  encodeTrack,
  type MatteTrack,
} from "../matte/matte-track";
import type {
  MatteBuildReply,
  MatteBuildRequest,
} from "../workers/matte-build.worker";
import { readFile } from "../storage/opfs";
import { mediaKey, saveFile } from "../storage/media-store";

/** The masks of a video are kept next to its preview copy, under the media's name and this ending. */
const fileName = (mediaId: string) => `${mediaId}.matte`;

const tracks = new Map<string, MatteTrack>();
const building = new Map<string, Promise<MatteTrack | null>>();
/** Videos whose masks could not be made: not tried again until the page is reloaded. */
const failed = new Set<string>();
const listeners = new Set<() => void>();
let queue: Promise<unknown> = Promise.resolve();

const changed = () => {
  for (const listener of listeners) listener();
};

/** For `useSyncExternalStore`: whether masks are being made for some video right now. */
export const subscribeMatteBuilding = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const isMatteBuilding = () => building.size > 0;

/** The masks of a video if this visit has them in memory; they are used the moment they are there. */
export const matteTrack = (designId: string, mediaId: string) =>
  tracks.get(mediaKey(designId, mediaId));

const canCompress = () =>
  typeof CompressionStream !== "undefined" &&
  typeof DecompressionStream !== "undefined";

const through = async (
  blob: Blob,
  stream: CompressionStream | DecompressionStream,
) => new Response(blob.stream().pipeThrough(stream)).arrayBuffer();

async function readSaved(
  designId: string,
  mediaId: string,
): Promise<MatteTrack | null> {
  if (!canCompress()) return null;
  const file = await readFile(designId, "proxy", fileName(mediaId)).catch(
    () => null,
  );
  if (!file || file.size === 0) return null;
  try {
    const bytes = await through(file, new DecompressionStream("deflate-raw"));
    return decodeTrack(new Uint8Array(bytes));
  } catch {
    return null;
  }
}

async function save(designId: string, mediaId: string, track: MatteTrack) {
  if (!canCompress()) return;
  try {
    const packed = await through(
      new Blob([encodeTrack(track) as BlobPart]),
      new CompressionStream("deflate-raw"),
    );
    await saveFile(designId, "proxy", fileName(mediaId), new Blob([packed]));
  } catch {
    // Kept in memory only; made again at the next visit.
  }
}

function runWorker(file: MediaFile): Promise<MatteTrack> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(
      new URL("../workers/matte-build.worker.ts", import.meta.url),
      { type: "module" },
    );
    worker.onmessage = (event: MessageEvent<MatteBuildReply>) => {
      if ("progress" in event.data) return;
      worker.terminate();
      if ("track" in event.data) resolve(event.data.track);
      else reject(new Error(event.data.error));
    };
    worker.onerror = (event) => {
      worker.terminate();
      reject(new Error(event.message));
    };
    const request: MatteBuildRequest = { file };
    worker.postMessage(request);
  });
}

/**
 * The masks of a video: from memory, from the device, or made now in a Worker, one video at a time (the analysis
 * must not take a weak phone's decoder from the playback). Resolves to null when they cannot be made; the editor
 * then analyses pictures as they play.
 */
export function ensureMatte(
  designId: string,
  mediaId: string,
  source: MediaFile,
): Promise<MatteTrack | null> {
  const key = mediaKey(designId, mediaId);
  const known = tracks.get(key);
  if (known) return Promise.resolve(known);
  if (failed.has(key)) return Promise.resolve(null);
  const pending = building.get(key);
  if (pending) return pending;
  const job = queue
    .then(async () => {
      const saved = await readSaved(designId, mediaId);
      if (saved) return saved;
      const made = await runWorker(source);
      void save(designId, mediaId, made);
      return made;
    })
    .then((track) => {
      tracks.set(key, track);
      return track;
    })
    .catch((error: unknown) => {
      captureError(error);
      failed.add(key);
      return null;
    })
    .finally(() => {
      building.delete(key);
      changed();
    });
  queue = job;
  building.set(key, job);
  changed();
  return job;
}
