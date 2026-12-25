import { clear, createStore, del, get, keys, set } from "idb-keyval";

import { captureError } from "@/shared/lib/observability";
import type { PartInfo, Take } from "./take-model";

/**
 * The take being recorded, on the device, so it is still there when the app is killed. What is recorded is written a
 * second at a time, each second on its own: a file written as one would only be kept once it was closed.
 */
const INFO = "take";

export interface TakeRecord extends Omit<Take, "parts"> {
  parts: PartInfo[];
  /** The part being recorded now. */
  open: { n: number; from: number } | null;
}

let store: ReturnType<typeof createStore> | null = null;
const db = () => (store ??= createStore("perpix-studio-takes", "kv"));

/** Takes that were thrown away: what a recorder still writes of them is not kept. */
const gone = new Set<string>();
let latest: string | null = null;
let queue: Promise<unknown> = Promise.resolve();

/** One write after another; false when the device would not keep it (no room, private browsing). */
function inOrder(write: () => Promise<unknown>): Promise<boolean> {
  const done = queue.then(write).then(
    () => true,
    (error: unknown) => {
      captureError(error);
      return false;
    },
  );
  queue = done;
  return done;
}

const chunkPrefix = (id: string, n: number) => `chunk/${id}/${n}/`;

async function chunkKeys(prefix: string): Promise<string[]> {
  const all = await keys<string>(db());
  const index = (key: string) => Number(key.slice(key.lastIndexOf("/") + 1));
  return all
    .filter((key) => key.startsWith(prefix))
    .sort((a, b) => index(a) - index(b));
}

export function saveRecord(record: TakeRecord): Promise<boolean> {
  if (gone.has(record.id)) return Promise.resolve(false);
  latest = record.id;
  return inOrder(() => set(INFO, record, db()));
}

export function saveChunk(
  id: string,
  n: number,
  index: number,
  blob: Blob,
): Promise<boolean> {
  return inOrder(async () => {
    if (!gone.has(id)) await set(`${chunkPrefix(id, n)}${index}`, blob, db());
  });
}

export function removePart(id: string, n: number): Promise<boolean> {
  return inOrder(async () => {
    for (const key of await chunkKeys(chunkPrefix(id, n))) await del(key, db());
  });
}

/** Everything that is kept: after a take is thrown away, and at sign-out. */
export function purgeTakes(): Promise<boolean> {
  if (latest) gone.add(latest);
  latest = null;
  return inOrder(() => clear(db()));
}

export async function readRecord(): Promise<TakeRecord | null> {
  try {
    await queue;
    return (await get<TakeRecord>(INFO, db())) ?? null;
  } catch (error) {
    captureError(error);
    return null;
  }
}

/** The seconds of one part, in order. */
export async function readChunks(id: string, n: number): Promise<Blob[]> {
  const found: Blob[] = [];
  for (const key of await chunkKeys(chunkPrefix(id, n))) {
    const chunk = await get<Blob>(key, db());
    if (chunk) found.push(chunk);
  }
  return found;
}
