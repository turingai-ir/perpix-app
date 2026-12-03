import { localStore } from "../../storage/local-store";
import { muxToBuffer, type Part } from "./mux";
import { checkPlayback } from "./play";
import type { EncodeJob } from "./spike-api";
import { openSpikeWorker, withSpikeWorker } from "./spike-worker";
import { bestJob } from "./support";

/** Two seconds at 30 fps. */
const FRAMES = 60;

interface Stored {
  job: EncodeJob;
  part: Part;
}

const hash = async (bytes: ArrayBuffer | null) => {
  if (!bytes) return null;
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return Array.from(digest.slice(0, 8), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
};

const encodePart = async (job: EncodeJob): Promise<Part> => {
  const outcome = await withSpikeWorker(({ api }) => api.encode(job));
  if (!outcome.ok || !outcome.decoder) throw new Error(outcome.error);
  return { decoder: outcome.decoder, packets: outcome.packets };
};

const compare = async (a: Part, b: Part, fps: number) => {
  const [hashA, hashB] = await Promise.all([
    hash(a.decoder.description),
    hash(b.decoder.description),
  ]);
  const playback = await checkPlayback(
    new Blob([await muxToBuffer([a, b], fps)], { type: "video/mp4" }),
  );
  return { same: hashA === hashB, hashA, hashB, ...playback };
};

/**
 * Experiment 4a: the same two seconds encoded by two workers at once. Part A is kept, for 4b after a reload.
 * Watch the second half of the video: it is part B, decoded with part A's description.
 */
export async function descriptionAcrossWorkers() {
  const job = await bestJob("1080p30", FRAMES, true);
  if (!job) return { error: "no supported codec at 1080p30" };
  const ports = [openSpikeWorker(), openSpikeWorker()];
  try {
    const [a, b] = await Promise.all(ports.map(({ api }) => api.encode(job)));
    if (!a.ok || !b.ok || !a.decoder || !b.decoder)
      return { error: a.error ?? b.error ?? "no decoder config" };
    const partA = { decoder: a.decoder, packets: a.packets };
    const stored: Stored = { job, part: partA };
    await localStore.putGlobal("spike-description", stored);
    return {
      codec: job.codec,
      ...(await compare(
        partA,
        { decoder: b.decoder, packets: b.packets },
        job.fps,
      )),
    };
  } finally {
    ports.forEach((port) => port.dispose());
  }
}

/** Experiment 4b: after a reload, the same two seconds again, against part A from before it. */
export async function descriptionAcrossSessions() {
  const stored = await localStore.getGlobal<Stored>("spike-description");
  if (!stored) return { error: "run 4a first, then reload the page" };
  const partB = await encodePart(stored.job);
  return {
    codec: stored.job.codec,
    ...(await compare(stored.part, partB, stored.job.fps)),
  };
}
