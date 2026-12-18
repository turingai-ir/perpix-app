import type { QueryClient } from "@tanstack/react-query";
import { APP_STORAGE_SCHEMA_VERSION } from "./schema";
import {
  clearStoreCompletely,
  listEntries,
  migrateAppStorage,
} from "./store";
import { hydratePreferences } from "./preferences";
import {
  clearPersistedQueryCache,
  hydrateQueryCache,
  startQueryCachePersistence,
} from "./query-cache";

export {
  APP_STORAGE_DB_NAME,
  APP_STORAGE_SCHEMA_VERSION,
  BLOCKED_QUERY_KEY_RE,
  type AppPrefKey,
  type StorageEnvelope,
  type StorageNamespace,
} from "./schema";
export {
  getPref,
  hydratePreferences,
  removePref,
  setPref,
  subscribePref,
} from "./preferences";
export {
  clearPersistedQueryCache,
  hydrateQueryCache,
  isPersistableQueryKey,
  startQueryCachePersistence,
} from "./query-cache";

/**
 * Single startup entry point:
 * 1. Runs schema migration (purges stale queries on version bump)
 * 2. Hydrates device preferences & cached API queries from IndexedDB
 * 3. Starts debounced TanStack Query persistence
 */
export async function initAppStorage(
  queryClient: QueryClient,
): Promise<() => void> {
  const stop = startQueryCachePersistence(queryClient);
  try {
    await migrateAppStorage();
    await Promise.all([hydratePreferences(), hydrateQueryCache(queryClient)]);
  } catch {
    // Never block or crash app startup if IndexedDB is restricted.
  }
  return stop;
}

/** Clears user-scoped data (`query:*`) on logout/account switch while keeping device preferences. */
export async function clearUserAppStorage(): Promise<void> {
  await clearPersistedQueryCache();
}

/** Wipes the entire unified IndexedDB store (queries + preferences + meta). */
export async function clearAllAppStorage(): Promise<void> {
  await clearStoreCompletely();
}

/** Diagnostic snapshot of the unified store for debugging or future storage UI. */
export async function getAppStorageStats(): Promise<{
  schemaVersion: number;
  queries: number;
  preferences: number;
  total: number;
}> {
  const all = await listEntries();
  let queries = 0;
  let preferences = 0;
  for (const [key] of all) {
    if (key.startsWith("query:")) queries += 1;
    else if (key.startsWith("pref:")) preferences += 1;
  }
  return {
    schemaVersion: APP_STORAGE_SCHEMA_VERSION,
    queries,
    preferences,
    total: all.length,
  };
}
