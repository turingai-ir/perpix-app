import { openVideo } from "../services/media-input";
import { nextPartNumber, type Part, type Take } from "./take-model";
import { readChunks, readRecord, type TakeRecord } from "./take-store";

/** How many of its last seconds a part cut off in the middle may lose to be readable. */
const MOST_DROPPED = 3;

async function lengthOf(blob: Blob): Promise<number> {
  const input = openVideo(blob);
  try {
    if (!(await input.getPrimaryVideoTrack())) return 0;
    return await input.computeDuration();
  } catch {
    return 0;
  } finally {
    input.dispose();
  }
}

/** The part that was still being recorded when the page ended, as far as it can be read. */
async function openPart(record: TakeRecord): Promise<Part | null> {
  if (!record.open) return null;
  const chunks = await readChunks(record.id, record.open.n);
  const type = chunks[0]?.type;
  for (let dropped = 0; dropped <= MOST_DROPPED; dropped += 1) {
    const kept = chunks.slice(0, chunks.length - dropped);
    if (kept.length === 0) return null;
    const blob = new Blob(kept, { type });
    const duration = await lengthOf(blob);
    const { n, from } = record.open;
    if (duration > 0) return { n, from, to: from, duration, blob };
  }
  return null;
}

export interface FoundTake {
  take: Take;
  /** Something that was recorded could not be read back. */
  lost: boolean;
}

/** The take kept on the device, or null when there is none with anything in it. */
export async function readTake(): Promise<FoundTake | null> {
  const record = await readRecord();
  if (!record) return null;
  const { parts: infos, open, ...shot } = record;
  const parts: Part[] = [];
  let lost = false;
  for (const info of infos) {
    const chunks = await readChunks(record.id, info.n);
    if (chunks.length === 0) lost = true;
    else {
      parts.push({
        ...info,
        blob: new Blob(chunks, { type: chunks[0].type }),
      });
    }
  }
  const unfinished = await openPart(record);
  if (unfinished) {
    parts.push({ ...unfinished, n: open?.n ?? nextPartNumber(parts) });
  } else if (open) lost = true;
  if (parts.length === 0) return null;
  return { take: { ...shot, parts }, lost };
}
