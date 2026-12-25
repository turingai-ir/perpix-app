import { convertVideo } from "./convert-video";
import { CanvasSink } from "mediabunny";

import { loadPreview } from "@/features/file-manager";
import type { VideoFacts, VideoObject } from "../objects/video/video-model";
import { findNative, listNative, removeNative } from "../storage/native-media";
import { listFiles, readFile, removeFile } from "../storage/opfs";
import type { MediaFile } from "../storage/media-file";
import { openVideo } from "./media-input";
import { dropDenoised } from "./denoise-media";
import { dropProxy } from "./proxy-media";
import { mediaKey, memory, saveMedia } from "../storage/media-store";
import { probeVideo, VideoUnsupported, type ProbedVideo } from "./video-probe";

export { MediaStorageFull } from "../storage/media-store";

export type MediaStatus = "loading" | "ready" | "missing" | "unsupported";

export type RelinkResult =
  | { kind: "relinked"; kept: boolean }
  | { kind: "replaced"; facts: VideoFacts };

/** How far apart two lengths may be for two files to be taken as one video. */
const SAME_LENGTH = 0.25;

const statuses = new Map<string, MediaStatus>();
const listeners = new Set<() => void>();
const loads = new Map<string, Promise<MediaFile | null>>();

const keyOf = mediaKey;

let version = 0;

const setStatus = (key: string, status: MediaStatus) => {
  // Saying the same again would send every listener to look again: a missing video would be looked for for ever.
  if (statuses.get(key) === status) return;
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
  for (const { mediaId, modifiedAt } of await listNative(designId)) {
    if (inUse.has(mediaId) || now - modifiedAt < ORPHAN_AGE) continue;
    await removeNative(designId, mediaId);
  }
  for (const kind of ["media", "proxy", "denoised"] as const) {
    for (const { name, file } of await listFiles(designId, kind)) {
      // A video's masks are kept as `<media id>.matte` next to its preview copy.
      const owner = name.replace(/\.matte$/, "");
      if (inUse.has(owner) || now - file.lastModified < ORPHAN_AGE) continue;
      await removeFile(designId, kind, name);
    }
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

/** Copies a video already probed on the device into the design's folder without probing twice. */
export async function storeLocalVideo(
  designId: string,
  file: File,
  probed: ProbedVideo,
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

/** Probes a local video file and converts it (see `convertVideo`) when the browser cannot decode it natively. */
export async function preparePlayableVideo(
  file: File,
): Promise<{ file: File; probed: ProbedVideo; converted: boolean }> {
  try {
    return { file, probed: await probeVideo(file), converted: false };
  } catch (error) {
    if (!(error instanceof VideoUnsupported)) throw error;
    try {
      const converted = await convertVideo(file);
      return { ...converted, converted: true };
    } catch {
      throw error;
    }
  }
}

/** Copies a video picked on the device into the design's folder and reads what it is. Nothing is uploaded. */
export async function importLocalVideo(
  designId: string,
  file: File,
): Promise<VideoFacts> {
  const prepared = await preparePlayableVideo(file);
  return storeLocalVideo(designId, prepared.file, prepared.probed);
}

/** Downloads and probes a gallery video before a design is created from it. */
export async function fetchGalleryVideo(
  fileId: string,
): Promise<{ blob: Blob; probed: ProbedVideo }> {
  const blob = await downloadGallery(fileId);
  const probed = await probeVideo(blob);
  return { blob, probed };
}

/** Saves an already-downloaded gallery video under `designId` and marks it ready. */
export async function storeGalleryVideo(
  designId: string,
  fileId: string,
  name: string,
  blob: Blob,
  probed: ProbedVideo,
): Promise<VideoFacts> {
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

/** Brings a video of the user's gallery onto the device, so the design plays and exports without the network. */
export async function importGalleryVideo(
  designId: string,
  fileId: string,
  name: string,
): Promise<VideoFacts> {
  const { blob, probed } = await fetchGalleryVideo(fileId);
  return storeGalleryVideo(designId, fileId, name, blob, probed);
}

/** Extracts a small upright data-URL thumbnail of the first frame for pre-creation previews. */
export async function captureVideoPoster(
  file: MediaFile,
  maxSide = 192,
): Promise<string | null> {
  const input = openVideo(file);
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track || !(await track.canDecode())) return null;
    const scale = Math.min(
      1,
      maxSide / Math.max(track.displayWidth, track.displayHeight),
    );
    const width = Math.max(1, Math.round(track.displayWidth * scale));
    const height = Math.max(1, Math.round(track.displayHeight * scale));
    const sink = new CanvasSink(track, { width, height, fit: "fill" });
    const frame = await sink.getCanvas(0);
    if (!frame) return null;
    const canvas = frame.canvas;
    if (canvas instanceof HTMLCanvasElement) {
      return canvas.toDataURL("image/webp", 0.75);
    }
    return null;
  } catch {
    return null;
  } finally {
    input.dispose();
  }
}

/** Whether a design that is or was open in this visit reads this video. */
export const isMediaInUse = (designId: string, mediaId: string) =>
  loads.has(keyOf(designId, mediaId)) || memory.has(keyOf(designId, mediaId));

/** Our copy of a video: in the app's own files, or in OPFS (every browser, and videos the app kept there before). */
const keptFile = async (
  designId: string,
  mediaId: string,
): Promise<MediaFile | null> =>
  (await findNative(designId, mediaId).catch(() => null)) ??
  (await readFile(designId, "media", mediaId).catch(() => null));

async function load(
  designId: string,
  object: VideoObject,
): Promise<MediaFile | null> {
  const { mediaId, source } = object;
  const held = memory.get(keyOf(designId, mediaId));
  if (held) return held;
  const kept = await keptFile(designId, mediaId);
  if (kept || source.kind !== "gallery") return kept;
  // The browser let the copy go; a gallery video is simply fetched again.
  const blob = await downloadGallery(source.fileId);
  await saveMedia(designId, mediaId, blob);
  return (await keptFile(designId, mediaId)) ?? blob;
}

/**
 * The video's file on this device, or null when it is not here: the browser cleared its storage, or the design
 * was opened on another device. A missing video from the device is picked again with `relinkLocalVideo`.
 */
export function resolveMedia(
  designId: string,
  object: VideoObject,
): Promise<MediaFile | null> {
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
  let playableFile = file;
  if (!sameFile) {
    const prepared = await preparePlayableVideo(file);
    playableFile = prepared.file;
    if (
      Math.abs(prepared.probed.duration - object.mediaDuration) > SAME_LENGTH
    ) {
      return {
        kind: "replaced",
        facts: await storeLocalVideo(designId, prepared.file, prepared.probed),
      };
    }
  }
  const key = keyOf(designId, object.mediaId);
  await dropProxy(designId, object.mediaId);
  await dropDenoised(designId, object.mediaId);
  const kept = await saveMedia(designId, object.mediaId, playableFile);
  loads.delete(key);
  await resolveMedia(designId, object);
  return { kind: "relinked", kept };
}
