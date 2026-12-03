import { localStore } from "../../storage/local-store";
import { checkPlayback } from "./play";
import { withSpikeWorker } from "./spike-worker";
import { bestJob } from "./support";

const WRITE_MEGABYTES = 100;
const BUFFER_BYTES = 8 * 1024 * 1024;
const MUX_FILE = "spike-mux.mp4";

const elapsed = (since: number) => Math.round(performance.now() - since);

/** Experiment 5: OPFS write speed in a worker, `createWritable` on the page, and a standard MP4 muxed to OPFS. */
export async function measureOpfs() {
  const createWritable = "createWritable" in FileSystemFileHandle.prototype;
  const job = await bestJob("1080p30", 60, true);
  const { megabytesPerSecond, bytes } = await withSpikeWorker(
    async ({ api }) => ({
      ...(await api.opfsWrite(WRITE_MEGABYTES)),
      ...(job ? await api.opfsMux(job, MUX_FILE) : { bytes: 0 }),
    }),
  );
  const root = await navigator.storage.getDirectory();
  const file = await (await root.getFileHandle(MUX_FILE)).getFile();
  const playback = await checkPlayback(new Blob([file], { type: "video/mp4" }));
  await root.removeEntry(MUX_FILE);
  return {
    megabytesPerSecond: Number(megabytesPerSecond.toFixed(1)),
    createWritable,
    muxBytes: bytes,
    ...playback,
  };
}

/** Experiment 6: an 8 MB buffer written to and read from the studio's IndexedDB. */
export async function measureIndexedDb() {
  const buffer = new Uint8Array(BUFFER_BYTES).fill(3).buffer;
  const writeStart = performance.now();
  await localStore.putGlobal("spike-buffer", buffer);
  const writeMs = elapsed(writeStart);
  const readStart = performance.now();
  const read = await localStore.getGlobal<ArrayBuffer>("spike-buffer");
  const readMs = elapsed(readStart);
  return { writeMs, readMs, intact: read?.byteLength === BUFFER_BYTES };
}
