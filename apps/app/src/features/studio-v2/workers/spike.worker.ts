import { expose, transfer } from "comlink";

import { encodeScene } from "../export/spike/encode";
import { muxToHandle } from "../export/spike/mux";
import { syncHandleOf, type SpikeApi } from "../export/spike/spike-api";

const MEGABYTE = 1024 * 1024;

const opfsFile = async (name: string) => {
  const root = await navigator.storage.getDirectory();
  return root.getFileHandle(name, { create: true });
};

/** The dev-only export spike. Loaded only by the spike page. */
const api: SpikeApi = {
  encode: async (job, onFrame) => {
    const outcome = await encodeScene(job, onFrame);
    const buffers = outcome.packets.map((packet) => packet.data);
    if (outcome.decoder?.description) buffers.push(outcome.decoder.description);
    return transfer(outcome, buffers);
  },
  opfsWrite: async (megabytes) => {
    const name = "spike-write.bin";
    const handle = await syncHandleOf(await opfsFile(name));
    const block = new Uint8Array(MEGABYTE).fill(7);
    const started = performance.now();
    try {
      for (let index = 0; index < megabytes; index += 1)
        handle.write(block, { at: index * MEGABYTE });
      handle.flush();
    } finally {
      handle.close();
    }
    const seconds = (performance.now() - started) / 1000;
    await (await navigator.storage.getDirectory()).removeEntry(name);
    return { megabytesPerSecond: megabytes / seconds };
  },
  opfsMux: async (job, name) => {
    const outcome = await encodeScene({ ...job, keepPackets: true });
    if (!outcome.ok || !outcome.decoder) throw new Error(outcome.error);
    const handle = await syncHandleOf(await opfsFile(name));
    try {
      handle.truncate(0);
      await muxToHandle(
        [{ decoder: outcome.decoder, packets: outcome.packets }],
        job.fps,
        handle,
      );
      return { bytes: handle.getSize() };
    } finally {
      handle.close();
    }
  },
};

expose(api);
