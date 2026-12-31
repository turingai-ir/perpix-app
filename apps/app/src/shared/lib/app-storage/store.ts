import { clear, createStore, del, entries, get, set } from "idb-keyval";
import {
  PREFS_DB_NAME,
  PREFS_STORE_NAME,
  QUERY_CACHE_DB_NAME,
  QUERY_CACHE_STORE_NAME,
  type VersionedRecord,
} from "./schema";

export const prefsStore =
  typeof indexedDB !== "undefined"
    ? createStore(PREFS_DB_NAME, PREFS_STORE_NAME)
    : null;

export const queryCacheStore =
  typeof indexedDB !== "undefined"
    ? createStore(QUERY_CACHE_DB_NAME, QUERY_CACHE_STORE_NAME)
    : null;

export type StoreHandle = ReturnType<typeof createStore> | null;

export async function readRecord<T>(
  store: StoreHandle,
  key: string,
): Promise<VersionedRecord<T> | undefined> {
  if (!store) return undefined;
  try {
    return await get<VersionedRecord<T>>(key, store);
  } catch {
    return undefined;
  }
}

export async function writeRecord<T>(
  store: StoreHandle,
  key: string,
  version: number,
  value: T,
  updatedAt = Date.now(),
): Promise<void> {
  if (!store) return;
  try {
    await set(key, { version, updatedAt, value } satisfies VersionedRecord<T>, store);
  } catch {
    // Ignore quota or private-mode IndexedDB errors.
  }
}

export async function deleteRecord(store: StoreHandle, key: string): Promise<void> {
  if (!store) return;
  try {
    await del(key, store);
  } catch {
    // Ignore storage errors.
  }
}

export async function listRecords<T = unknown>(
  store: StoreHandle,
): Promise<[string, VersionedRecord<T>][]> {
  if (!store) return [];
  try {
    return await entries<string, VersionedRecord<T>>(store);
  } catch {
    return [];
  }
}

export async function clearAllRecords(store: StoreHandle): Promise<void> {
  if (!store) return;
  try {
    await clear(store);
  } catch {
    // Ignore storage errors.
  }
}
