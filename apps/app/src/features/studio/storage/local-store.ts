import { del, delMany, get, set } from "idb-keyval";

import {
  designKey,
  designPrefix,
  globalKey,
  metaKey,
  parseKey,
  type DesignKind,
  type GlobalName,
} from "./keys";
import { purgeNative, removeNative } from "./native-media";
import { removeAllFiles, removeDesignFolder } from "./opfs";
import { DB_NAME, closeStudioDb, studioStore } from "./store";

export interface DesignMeta {
  designId: string;
  lastOpenedAt: number;
  /** ms epoch; null when unknown */
  expireAt: number | null;
}

export interface Entry {
  kind: DesignKind;
  id: string;
  value: unknown;
}

const keysBetween = (from: string, to: string) =>
  studioStore("readonly", async (store) => {
    const request = store.getAllKeys(IDBKeyRange.bound(from, to));
    return new Promise<IDBValidKey[]>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }).then((keys) =>
    keys.filter((key): key is string => typeof key === "string"),
  );

const withPrefix = (prefix: string) => keysBetween(prefix, `${prefix}￿`);

/** All of the entries or none: a value that cannot be cloned aborts the transaction. */
const writeAll = (pairs: readonly [string, unknown][]) =>
  studioStore("readwrite", (store) => {
    const finished = new Promise<void>((resolve, reject) => {
      store.transaction.oncomplete = () => resolve();
      store.transaction.onerror = () => reject(store.transaction.error);
      store.transaction.onabort = () => reject(store.transaction.error);
    });
    try {
      for (const [key, value] of pairs) store.put(value, key);
    } catch (error) {
      store.transaction.abort();
      finished.catch(() => undefined);
      throw error;
    }
    return finished;
  });

async function deleteDatabase(): Promise<void> {
  await closeStudioDb();
  await new Promise<void>((resolve) => {
    const request = indexedDB.deleteDatabase(DB_NAME);
    request.onsuccess = () => resolve();
    request.onerror = () => resolve();
    request.onblocked = () => resolve();
  });
}

/** The only door to the studio's local data: nothing else touches IndexedDB or OPFS for it. */
export const localStore = {
  put: (designId: string, kind: DesignKind, id: string, value: unknown) =>
    set(designKey(designId, kind, id), value, studioStore),

  putMany: (designId: string, entries: readonly Entry[]) =>
    writeAll(
      entries.map((entry) => [
        designKey(designId, entry.kind, entry.id),
        entry.value,
      ]),
    ),

  get: <T>(designId: string, kind: DesignKind, id: string) =>
    get<T>(designKey(designId, kind, id), studioStore),

  /** Full keys of one design, or of one kind of it. */
  list: (designId: string, kind?: DesignKind) =>
    withPrefix(
      kind ? `${designPrefix(designId)}${kind}/` : designPrefix(designId),
    ),

  remove: (designId: string, kind: DesignKind, id: string) =>
    del(designKey(designId, kind, id), studioStore),

  /** Notes that the design was opened now; an `expireAt` already known stays unless the patch gives one. */
  async touch(designId: string, patch: { expireAt?: number | null } = {}) {
    const before = await get<DesignMeta>(metaKey(designId), studioStore);
    const meta: DesignMeta = {
      designId,
      lastOpenedAt: Date.now(),
      expireAt:
        patch.expireAt === undefined
          ? (before?.expireAt ?? null)
          : patch.expireAt,
    };
    await set(metaKey(designId), meta, studioStore);
  },

  /** Records a new end for a design this device already knows; it does not count as opening it. */
  async setExpiry(designId: string, expireAt: number) {
    const before = await get<DesignMeta>(metaKey(designId), studioStore);
    if (!before || before.expireAt === expireAt) return;
    await set(metaKey(designId), { ...before, expireAt }, studioStore);
  },

  readMeta: (designId: string) =>
    get<DesignMeta>(metaKey(designId), studioStore),

  allKeys: () => keysBetween("", "￿"),

  async allDesignIds() {
    const keys = await withPrefix("design/");
    const ids = keys.map((key) => parseKey(key)?.designId);
    return [...new Set(ids.filter((id) => id !== undefined))];
  },

  /** IndexedDB first, then the files; a browser without OPFS is not an error. */
  async purgeDesign(designId: string) {
    await delMany(await withPrefix(designPrefix(designId)), studioStore);
    await removeDesignFolder(designId).catch(() => undefined);
    await removeNative(designId);
  },

  async purgeAll() {
    // Apart from each other: one that fails must not leave the last user's videos to the next.
    await Promise.allSettled([
      deleteDatabase(),
      removeAllFiles(),
      purgeNative(),
    ]);
  },

  putGlobal: (name: GlobalName, value: unknown) =>
    set(globalKey(name), value, studioStore),

  getGlobal: <T>(name: GlobalName) => get<T>(globalKey(name), studioStore),

  removeGlobal: (name: GlobalName) => del(globalKey(name), studioStore),
};
