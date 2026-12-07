import { loadPreview } from "@/features/file-manager";
import type { VideoFacts, VideoObject } from "../objects/video/video-model";
import { listFiles, readFile, removeFile } from "../storage/opfs";
import { mediaKey, memory, saveMedia } from "./media-store";
import { probeVideo } from "./video-probe";

export { MediaStorageFull } from "./media-store";

export type MediaStatus = "loading" | "ready" | "missing" | "unsupported";

export type RelinkResult =
  | { kind: "relinked"; kept: boolean }
  | { kind: "replaced"; facts: VideoFacts };

/** How far apart two lengths may be for two files to be taken as one video. */
const SAME_LENGTH = 0.25;

const statuses = new Map<string, MediaStatus>();
const listeners = new Set<() => void>();
const loads = new Map<string, Promise<Blob | null>>();

const keyOf = mediaKey;

let version = 0;

const setStatus = (key: string, status: MediaStatus) => {
  statuses.set(key, status);
  version++;
  listeners.forEach((listener) => listener());
};

export const mediaStatus = (designId: string, mediaId: string) =>
  statuses.get(keyOf(designId, mediaId)) ?? "loading";

/** A copy no video of the design has used for this long is let go; a fresh one may belong to another tab. */
const ORPHAN_AGE = 24 * 60 * 60_000;

/**
 * Removes the copies of videos the design no longer has (a deleted video's file would otherwise stay on the
 * phone for as long as the design does). Run when the editor opens, before any undo could bring one back.
 */
export async function pruneMedia(
  designId: string,
  inUse: ReadonlySet<string>,
): Promise<void> {
  const now = Date.now();
  for (const { name, file } of await listFiles(designId, "media")) {
    if (inUse.has(name) || now - file.lastModified < ORPHAN_AGE) continue;
    await removeFile(designId, "media", name);
  }
}

/** The file is here, but this browser could not decode it. */
export const markUnsupported = (designId: string, mediaId: string) =>
  setStatus(keyOf(designId, mediaId), "unsupported");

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

async function storeLocalVideo(
  designId: string,
  file: File,
  probed: Awaited<ReturnType<typeof probeVideo>>,
): Promise<VideoFacts> {
  const mediaId = crypto.randomUUID();
  const kept = await saveMedia(designId, mediaId, file);
  setStatus(keyOf(designId, mediaId), "ready");
  return {
    ...probed,
    kept,
    mediaId,
    source: {
      kind: "local",
      name: file.name,
      size: file.size,
      lastModified: file.lastModified,
    },
  };
}

/** Copies a video picked on the device into the design's folder and reads what it is. Nothing is uploaded. */
export async function importLocalVideo(
  designId: string,
  file: File,
): Promise<VideoFacts> {
  return storeLocalVideo(designId, file, await probeVideo(file));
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
  // A gallery video that could not be kept is fetched again next time: nothing to tell the user.
  await saveMedia(designId, mediaId, blob);
  setStatus(keyOf(designId, mediaId), "ready");
  return {
    ...probed,
    kept: true,
    mediaId,
    source: { kind: "gallery", fileId, name },
  };
}

async function load(
  designId: string,
  object: VideoObject,
): Promise<Blob | null> {
  const held = memory.get(keyOf(designId, object.mediaId));
  if (held) return held;
  const kept = await readFile(designId, "media", object.mediaId).catch(
    () => null,
  );
  if (kept) return kept;
  if (object.source.kind !== "gallery") return null;
  // The browser let the copy go; a gallery video is simply fetched again.
  const blob = await downloadGallery(object.source.fileId);
  await saveMedia(designId, object.mediaId, blob);
  return blob;
}

/**
 * The video's file on this device, or null when it is not here: the browser cleared its storage, or the design
 * was opened on another device. A missing video from the device is picked again with `relinkLocalVideo`.
 */
export function resolveMedia(
  designId: string,
  object: VideoObject,
): Promise<Blob | null> {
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
 * Puts back a video from the device that is missing here, from `file` the user picked again. If it looks like
 * the same video (same name and size, or failing that — a phone may hand over a fresh copy — the same length),
 * it relinks the existing object; otherwise it imports `file` as a new video so the old one can be replaced.
 */
export async function relinkLocalVideo(
  designId: string,
  object: VideoObject,
  file: File,
): Promise<RelinkResult> {
  const { source } = object;
  const sameFile =
    source.kind === "local" &&
    source.name === file.name &&
    source.size === file.size;
  if (!sameFile) {
    const probed = await probeVideo(file);
    if (Math.abs(probed.duration - object.mediaDuration) > SAME_LENGTH) {
      return {
        kind: "replaced",
        facts: await storeLocalVideo(designId, file, probed),
      };
    }
  }
  const key = keyOf(designId, object.mediaId);
  const kept = await saveMedia(designId, object.mediaId, file);
  loads.delete(key);
  await resolveMedia(designId, object);
  return { kind: "relinked", kept };
}
