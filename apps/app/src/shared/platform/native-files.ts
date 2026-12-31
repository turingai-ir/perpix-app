import { registerPlugin } from "@capacitor/core";
import { Directory, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";

import { canWriteNativeMedia } from "./index";
import { writeWork } from "./native-media";

interface DeviceFilesPlugin {
  /** Copies a file from the app's cache to the phone: a video to the gallery, anything else to Downloads. */
  save(options: { uri: string; name: string; mimeType: string }): Promise<void>;
  /** Names a file of the work folder and moves it to the outbox. */
  stage(options: { path: string; name: string }): Promise<{ uri: string }>;
  /** Downloads an https address to Downloads, with a notification. */
  download(options: { url: string }): Promise<void>;
}

const DeviceFiles = registerPlugin<DeviceFilesPlugin>("DeviceFiles");

const OUTBOX = "outbox";
/** Here the bridge takes text only, so a video crosses it in pieces that stay small in memory. */
const CHUNK_BYTES = 1024 * 1024;

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const url = reader.result as string;
      resolve(url.slice(url.indexOf(",") + 1));
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** A name from a design title, without what a path or the media store refuses. */
export function safeFileName(name: string): string {
  const clean = name
    // eslint-disable-next-line no-control-regex
    .replace(/[\\/:*?"<>|%#\u0000-\u001f]/g, "-")
    .replace(/^\.+/, "")
    .trim();
  return clean || "perpix";
}

/** Writes `blob` to the app's cache and returns its `file://` address. Only the last file is kept there. */
async function writeToCache(blob: Blob, name: string): Promise<string> {
  if (!canWriteNativeMedia()) return writeAsText(blob, name);
  const path = `${crypto.randomUUID()}/file`;
  await writeWork(path, blob);
  const { uri } = await DeviceFiles.stage({ path, name: safeFileName(name) });
  return uri;
}

/** The slow way, for a WebView that cannot take raw bytes. */
async function writeAsText(blob: Blob, name: string): Promise<string> {
  const directory = Directory.Cache;
  const path = `${OUTBOX}/${safeFileName(name)}`;
  await Filesystem.rmdir({ path: OUTBOX, directory, recursive: true }).catch(
    () => undefined, // Nothing was there yet.
  );
  const { uri } = await Filesystem.writeFile({
    path,
    directory,
    recursive: true,
    data: await toBase64(blob.slice(0, CHUNK_BYTES)),
  });
  for (let start = CHUNK_BYTES; start < blob.size; start += CHUNK_BYTES) {
    const data = await toBase64(blob.slice(start, start + CHUNK_BYTES));
    await Filesystem.appendFile({ path, directory, data });
  }
  return uri;
}

const isCancelled = (error: unknown) =>
  error instanceof Error && /cancel/i.test(error.message);

/** What became of a file: kept on the phone, given to another app, or neither as the user closed the sheet. */
export type FileDelivery = "saved" | "handed-over" | "cancelled";

async function openShareSheet(
  uri: string,
  name: string,
): Promise<FileDelivery> {
  try {
    await Share.share({ title: name, files: [uri] });
    return "handed-over";
  } catch (error) {
    // A closed sheet is not a failure.
    if (!isCancelled(error)) throw error;
    return "cancelled";
  }
}

export async function shareNativeFile(blob: Blob, name: string) {
  return openShareSheet(await writeToCache(blob, name), name);
}

/**
 * Saves the file on the phone and says what became of it. Android 9 and older have no media store to write to without
 * a storage permission, so there the share sheet opens instead.
 */
export async function saveNativeFile(
  blob: Blob,
  name: string,
): Promise<FileDelivery> {
  const uri = await writeToCache(blob, name);
  try {
    await DeviceFiles.save({
      uri,
      name: safeFileName(name),
      mimeType: blob.type.split(";")[0] || "application/octet-stream",
    });
    return "saved";
  } catch (error) {
    if ((error as { code?: string }).code !== "UNAVAILABLE") throw error;
    return openShareSheet(uri, name);
  }
}

export const downloadNativeUrl = (url: string) => DeviceFiles.download({ url });
