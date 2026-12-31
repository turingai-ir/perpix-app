import { registerPlugin } from "@capacitor/core";

/** A file of the app's media library, next to the design it belongs to. */
export interface NativeMediaEntry {
  designId: string;
  mediaId: string;
  size: number;
  modifiedAt: number;
}

interface MediaLibraryPlugin {
  list(options: { designId?: string }): Promise<{ files: NativeMediaEntry[] }>;
  remove(options: { designId: string; mediaId?: string }): Promise<void>;
  removeAll(): Promise<void>;
}

/** Takes raw bytes, which a plugin call cannot (it would need them as text). Answers every message in turn. */
interface MediaPort {
  postMessage: (message: string | ArrayBuffer) => void;
  onmessage: ((event: { data: unknown }) => void) | null;
}

const library = registerPlugin<MediaLibraryPlugin>("MediaLibrary");

/** A piece is held in memory on both sides of the bridge while it crosses. */
const PIECE_BYTES = 4 * 1024 * 1024;

const portOf = () => (window as { perpixMedia?: MediaPort }).perpixMedia;

function send(port: MediaPort, message: string | ArrayBuffer): Promise<void> {
  return new Promise((resolve, reject) => {
    port.onmessage = ({ data }) => {
      port.onmessage = null;
      if (data === "ok") resolve();
      else if (data === "error:full") {
        // What a browser says too when there is no room.
        reject(new DOMException("The phone is full", "QuotaExceededError"));
      } else reject(new Error(`The media library: ${String(data)}`));
    };
    port.postMessage(message);
  });
}

async function write(path: string, file: Blob) {
  const port = portOf();
  if (!port) throw new Error("No media library");
  await send(port, `open:${file.size}:${path}`);
  for (let start = 0; start < file.size; start += PIECE_BYTES) {
    const piece = file.slice(start, start + PIECE_BYTES);
    await send(port, await piece.arrayBuffer());
  }
  await send(port, "close");
}

let queue: Promise<unknown> = Promise.resolve();

/** One at a time: the port knows a single open file. */
function writeInTurn(path: string, file: Blob): Promise<void> {
  const job = queue.then(() => write(path, file));
  queue = job.catch(() => {});
  return job;
}

/** Copies `file` into the app's own files. */
export const writeMedia = (designId: string, mediaId: string, file: Blob) =>
  writeInTurn(`${designId}/${mediaId}`, file);

/** Copies `file` to `<job>/<name>` of the folder for files on their way through; `job` is a uuid. */
export const writeWork = (path: string, file: Blob) =>
  writeInTurn(`work/${path}`, file);

/** The files of one design, or of all of them. */
export const listMedia = async (designId?: string) =>
  (await library.list({ designId })).files;

/** Removes one file, or every file of the design. */
export const removeMedia = (designId: string, mediaId?: string) =>
  library.remove({ designId, mediaId });

export const removeAllMedia = () => library.removeAll();
