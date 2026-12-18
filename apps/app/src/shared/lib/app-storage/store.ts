import { clear, createStore, del, entries, get, set } from "idb-keyval";
import {
  APP_STORAGE_DB_NAME,
  APP_STORAGE_SCHEMA_VERSION,
  APP_STORAGE_STORE_NAME,
  META_VERSION_KEY,
  type StorageEnvelope,
  type StorageNamespace,
} from "./schema";

export const appStorageStore =
  typeof indexedDB !== "undefined"
    ? createStore(APP_STORAGE_DB_NAME, APP_STORAGE_STORE_NAME)
    : null;

export function makeEnvelope<T>(
  namespace: StorageNamespace,
  value: T,
  updatedAt = Date.now(),
): StorageEnvelope<T> {
  return {
    version: APP_STORAGE_SCHEMA_VERSION,
    namespace,
    updatedAt,
    value,
  };
}

export async function readEnvelope<T>(
  fullKey: string,
): Promise<StorageEnvelope<T> | undefined> {
  if (!appStorageStore) return undefined;
  try {
    return await get<StorageEnvelope<T>>(fullKey, appStorageStore);
  } catch {
    return undefined;
  }
}

export async function writeEnvelope<T>(
  fullKey: string,
  envelope: StorageEnvelope<T>,
): Promise<void> {
  if (!appStorageStore) return;
  try {
    await set(fullKey, envelope, appStorageStore);
  } catch {
    // Ignore quota or private-mode IndexedDB errors.
  }
}

export async function deleteEntry(fullKey: string): Promise<void> {
  if (!appStorageStore) return;
  try {
    await del(fullKey, appStorageStore);
  } catch {
    // Ignore storage errors.
  }
}

export async function listEntries(): Promise<[string, StorageEnvelope][]> {
  if (!appStorageStore) return [];
  try {
    return await entries<string, StorageEnvelope>(appStorageStore);
  } catch {
    return [];
  }
}

export async function clearNamespace(
  namespace: StorageNamespace,
): Promise<number> {
  if (!appStorageStore) return 0;
  const prefix = `${namespace}:`;
  const all = await listEntries();
  const targets = all.filter(([key]) => key.startsWith(prefix));
  await Promise.allSettled(targets.map(([key]) => deleteEntry(key)));
  return targets.length;
}

export async function clearStoreCompletely(): Promise<void> {
  if (!appStorageStore) return;
  try {
    await clear(appStorageStore);
  } catch {
    // Ignore storage errors.
  }
}

/**
 * Ensures the unified IndexedDB store matches `APP_STORAGE_SCHEMA_VERSION`.
 * On version mismatch, stale `query:*` entries are purged cleanly while compatible
 * preference entries remain intact (no IndexedDB `onupgradeneeded` multi-tab deadlocks).
 */
export async function migrateAppStorage(): Promise<{
  previousVersion: number | null;
  currentVersion: number;
  migrated: boolean;
}> {
  if (!appStorageStore) {
    return {
      previousVersion: null,
      currentVersion: APP_STORAGE_SCHEMA_VERSION,
      migrated: false,
    };
  }

  const versionMeta = await readEnvelope<number>(META_VERSION_KEY);
  const previousVersion =
    versionMeta && typeof versionMeta.value === "number"
      ? versionMeta.value
      : null;

  if (previousVersion === APP_STORAGE_SCHEMA_VERSION) {
    return {
      previousVersion,
      currentVersion: APP_STORAGE_SCHEMA_VERSION,
      migrated: false,
    };
  }

  // Schema changed (or first run): drop stale cached API responses.
  await clearNamespace("query");

  await writeEnvelope(
    META_VERSION_KEY,
    makeEnvelope("meta", APP_STORAGE_SCHEMA_VERSION),
  );

  return {
    previousVersion,
    currentVersion: APP_STORAGE_SCHEMA_VERSION,
    migrated: true,
  };
}
