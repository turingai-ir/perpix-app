import { loadPreview } from "@/features/file-manager";
import { createWorkerPort } from "@/shared/lib/worker";
import type {
  VideoFacts,
  VideoObject,
} from "../objects/video/video-model";
import { readFile } from "../storage/opfs";
import type { MediaStoreApi } from "../workers/media-store-api";
import { ledger } from "./resource-ledger";
import { probeVideo } from "./video-probe";

/** There is not room on the device for a copy of the video. */
export class MediaStorageFull extends Error {
  constructor() {
    super("Not enough storage for the video");
    this.name = "MediaStorageFull";
  }
}

/** The file picked to stand in for a missing video is not the same video. */
export class VideoMismatch extends Error {
  constructor() {
    super("The picked file is not the missing video");
    this.name = "VideoMismatch";
  }
}

export type MediaStatus = "loading" | "ready" | "missing" | "unsupported";

/** Room left over a video's size, for the rest of what the design keeps. */
const HEADROOM = 1.1;
/** How far apart two lengths may be for two files to be taken as one video. */
const SAME_LENGTH = 0.25;

async function saveMedia(designId: string, name: string, file: Blob) {
  const { quota, usage } = await navigator.storage.estimate();
  if (quota !== undefined && quota - (usage ?? 0) < file.size * HEADROOM) {
    throw new MediaStorageFull();
  }
  // Safari wipes what a site keeps after a week without a visit unless it may keep it; ask, it costs nothing.
  void navigator.storage.persist?.().catch(() => false);
  const port = createWorkerPort<MediaStoreApi>(
    new Worker(new URL("../workers/media-store.worker.ts", import.meta.url), {
      type: "module",
    }),
  );
  const release = ledger.open("worker");
  try {
    await port.api.save(designId, name, file);
  } finally {
    port.dispose();
    release();
  }
}

const statuses = new Map<string, MediaStatus>();
const listeners = new Set<() => void>();
const loads = new Map<string, Promise<File | null>>();

const keyOf = (designId: string, mediaId: string) => `${designId}/${mediaId}`;

let version = 0;

const setStatus = (key: string, status: MediaStatus) => {
  statuses.set(key, status);
  version++;
  listeners.forEach((listener) => listener());
};

export const mediaStatus = (designId: string, mediaId: string) =>
  statuses.get(keyOf(designId, mediaId)) ?? "loading";

/** Moves on whenever any video's status changes, so whoever waits for a file knows to look again. */
export const mediaVersion = () => version;

export const subscribeMedia = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

async function downloadGallery(fileId: string): Promise<Blob> {
  const { download_url } = await loadPreview(fileId);
  const response = await fetch(download_url);
  if (!response.ok) throw new Error(`Download failed: ${response.status}`);
  return response.blob();
}

/** Copies a video picked on the device into the design's folder and reads what it is. Nothing is uploaded. */
export async function importLocalVideo(
  designId: string,
  file: File,
): Promise<VideoFacts> {
  const probed = await probeVideo(file);
  const mediaId = crypto.randomUUID();
  await saveMedia(designId, mediaId, file);
  setStatus(keyOf(designId, mediaId), "ready");
  return {
    ...probed,
    mediaId,
    source: {
      kind: "local",
      name: file.name,
      size: file.size,
      lastModified: file.lastModified,
    },
  };
}

/** Brings a video of the user's gallery onto the device, so the design plays and exports without the network. */
export async function importGalleryVideo(
  designId: string,
  fileId: string,
  name: string,
): Promise<VideoFacts> {
  const blob = await downloadGallery(fileId);
  const probed = await probeVideo(blob);
  const mediaId = crypto.randomUUID();
  await saveMedia(designId, mediaId, blob);
  setStatus(keyOf(designId, mediaId), "ready");
  return { ...probed, mediaId, source: { kind: "gallery", fileId, name } };
}

async function load(designId: string, object: VideoObject) {
  const kept = await readFile(designId, "media", object.mediaId);
  if (kept) return kept;
  if (object.source.kind !== "gallery") return null;
  // The browser let the copy go; a gallery video is simply fetched again.
  await saveMedia(designId, object.mediaId, await downloadGallery(object.source.fileId));
  return readFile(designId, "media", object.mediaId);
}

/**
 * The video's file on this device, or null when it is not here: the browser cleared its storage, or the design
 * was opened on another device. A missing video from the device is picked again with `relinkLocalVideo`.
 */
export function resolveMedia(
  designId: string,
  object: VideoObject,
): Promise<File | null> {
  const key = keyOf(designId, object.mediaId);
  const known = loads.get(key);
  if (known) return known;
  const loading = load(designId, object)
    .then((file) => {
      setStatus(key, file ? "ready" : "missing");
      if (!file) loads.delete(key);
      return file;
    })
    .catch((error: unknown) => {
      loads.delete(key);
      setStatus(key, "missing");
      throw error;
    });
  loads.set(key, loading);
  return loading;
}

/**
 * Puts back a video from the device that is missing here, from `file` the user picked again. It must be the same
 * video: the same name and size, or failing that (a phone may hand over a fresh copy) the same length.
 */
export async function relinkLocalVideo(
  designId: string,
  object: VideoObject,
  file: File,
): Promise<void> {
  const { source } = object;
  const sameFile =
    source.kind === "local" &&
    source.name === file.name &&
    source.size === file.size;
  if (!sameFile) {
    const probed = await probeVideo(file);
    if (Math.abs(probed.duration - object.mediaDuration) > SAME_LENGTH) {
      throw new VideoMismatch();
    }
  }
  const key = keyOf(designId, object.mediaId);
  await saveMedia(designId, object.mediaId, file);
  loads.delete(key);
  await resolveMedia(designId, object);
}
