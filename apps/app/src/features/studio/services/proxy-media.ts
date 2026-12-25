import type { MediaFile } from "../storage/media-file";
import { BufferTarget, Conversion, Mp4OutputFormat, Output } from "mediabunny";

import { WorkGate } from "../model/work-gate";
import { readFile, removeFile } from "../storage/opfs";
import { openGatedVideo } from "./gated-source";
import { mediaKey, saveFile } from "../storage/media-store";

/** The short side of the preview copy: sharp enough for a phone's canvas, light enough for a weak phone to decode. */
export const PROXY_SHORT_SIDE = 360;
/** A video whose short side is already about this small is previewed as it is. */
const NEEDS_PROXY_ABOVE = 480;
const PROXY_FRAME_RATE = 30;
const PROXY_BITRATE = 900_000;
/** A keyframe every second, so scrubbing never decodes far to reach a frame. */
const KEY_FRAME_SECONDS = 1;

const ready = new Set<string>();
/** Videos that need no copy or could not be given one: not tried again until the page is reloaded. */
const skipped = new Set<string>();
const building = new Map<string, Promise<boolean>>();
let queue: Promise<unknown> = Promise.resolve();

/** Held while the design plays, so making a copy never takes the decoder and the CPU from the playback. */
const work = new WorkGate();

/** Holds the making of preview copies where it is (while playing), or lets it go on. */
export const holdProxyWork = (hold: boolean) => {
  if (hold) work.pause();
  else work.resume();
};

const even = (value: number) => Math.max(2, Math.round(value / 2) * 2);

/** Whether a smaller copy of this video for the preview is on the device (as far as this visit knows). */
export const hasProxy = (designId: string, mediaId: string) =>
  ready.has(mediaKey(designId, mediaId));

/** The preview copy of a video, or null when there is none (yet); the editor then previews the original. */
export async function loadProxy(
  designId: string,
  mediaId: string,
): Promise<Blob | null> {
  const key = mediaKey(designId, mediaId);
  const file = await readFile(designId, "proxy", mediaId).catch(() => null);
  if (file && file.size > 0) {
    ready.add(key);
    return file;
  }
  ready.delete(key);
  return null;
}

/** Forgets the preview copy, for when the video it was made from is replaced. */
export async function dropProxy(designId: string, mediaId: string) {
  ready.delete(mediaKey(designId, mediaId));
  skipped.delete(mediaKey(designId, mediaId));
  await removeFile(designId, "proxy", mediaId).catch(() => {});
}

async function convert(original: MediaFile): Promise<Blob | null> {
  const input = openGatedVideo(original, work);
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track) return null;
    const { displayWidth: width, displayHeight: height } = track;
    if (Math.min(width, height) <= NEEDS_PROXY_ABOVE) return null;
    const scale = PROXY_SHORT_SIDE / Math.min(width, height);
    const output = new Output({
      format: new Mp4OutputFormat({ fastStart: "in-memory" }),
      target: new BufferTarget(),
    });
    const conversion = await Conversion.init({
      input,
      output,
      // Sound is played from the original, so the copy carries none.
      audio: { discard: true },
      video: {
        width: even(width * scale),
        height: even(height * scale),
        fit: "fill",
        frameRate: PROXY_FRAME_RATE,
        codec: "avc",
        bitrate: PROXY_BITRATE,
        keyFrameInterval: KEY_FRAME_SECONDS,
      },
    });
    if (!conversion.isValid) return null;
    await conversion.execute();
    const { buffer } = output.target as BufferTarget;
    return buffer ? new Blob([buffer], { type: "video/mp4" }) : null;
  } finally {
    input.dispose();
  }
}

async function build(
  designId: string,
  mediaId: string,
  original: MediaFile,
): Promise<boolean> {
  try {
    const proxy = await convert(original);
    if (!proxy) return false;
    // A copy that cannot be kept is not worth having: it would be made again at every visit.
    if (!(await saveFile(designId, "proxy", mediaId, proxy))) return false;
    ready.add(mediaKey(designId, mediaId));
    return true;
  } catch {
    return false;
  }
}

/**
 * Makes the 360p preview copy of a video in the background, one at a time (two conversions would take a weak
 * phone's decoder from the playback), and only while the design does not play (see `holdProxyWork`).
 * Resolves to whether a copy is there now. Never throws: without a copy
 * the editor simply previews the original.
 */
export function ensureProxy(
  designId: string,
  mediaId: string,
  original: MediaFile,
): Promise<boolean> {
  const key = mediaKey(designId, mediaId);
  if (ready.has(key)) return Promise.resolve(true);
  if (skipped.has(key)) return Promise.resolve(false);
  const known = building.get(key);
  if (known) return known;
  const job = queue
    .then(() => loadProxy(designId, mediaId))
    .then((existing) => (existing ? true : build(designId, mediaId, original)))
    .then((made) => {
      if (!made) skipped.add(key);
      return made;
    })
    .finally(() => building.delete(key));
  queue = job.catch(() => {});
  building.set(key, job);
  return job;
}
