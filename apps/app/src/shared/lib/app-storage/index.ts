import type { QueryClient } from "@tanstack/react-query";
import { QUERY_CACHE_VERSION } from "./schema";
import {
  clearAllRecords,
  listRecords,
  prefsStore,
  queryCacheStore,
} from "./store";
import { hydratePreferences } from "./preferences";
import {
  clearPersistedQueryCache,
  hydrateQueryCache,
  startQueryCachePersistence,
} from "./query-cache";

export {
  BLOCKED_QUERY_KEY_RE,
  PREF_DEFINITIONS,
  PREFS_DB_NAME,
  QUERY_CACHE_DB_NAME,
  QUERY_CACHE_VERSION,
  type AppPrefKey,
  type PrefDefinition,
  type VersionedRecord,
} from "./schema";
export {
  getPref,
  hydratePreferences,
  removePref,
  resolveVersionedPref,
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
 * Startup initializer for both isolated IndexedDB stores:
 *  - `perpix-prefs` (per-key versioning & lazy migration)
 *  - `perpix-query-cache` (global version buster & TTL)
 */
export async function initAppStorage(
  queryClient: QueryClient,
): Promise<() => void> {
  const stop = startQueryCachePersistence(queryClient);
  try {
    await Promise.all([hydratePreferences(), hydrateQueryCache(queryClient)]);
  } catch {
    // Never block or crash app startup if IndexedDB is restricted.
  }
  return stop;
}

/** Clears user-scoped query cache on logout/account switch while keeping device preferences. */
export async function clearUserAppStorage(): Promise<void> {
  await clearPersistedQueryCache();
}

/** Wipes both isolated IndexedDB stores (queries and preferences). */
export async function clearAllAppStorage(): Promise<void> {
  await Promise.all([
    clearPersistedQueryCache(),
    clearAllRecords(prefsStore),
  ]);
}

/** Diagnostic snapshot of both isolated IndexedDB stores. */
export async function getAppStorageStats(): Promise<{
  queryCacheVersion: number;
  queries: number;
  preferences: number;
}> {
  const [queries, preferences] = await Promise.all([
    listRecords(queryCacheStore),
    listRecords(prefsStore),
  ]);
  return {
    queryCacheVersion: QUERY_CACHE_VERSION,
    queries: queries.length,
    preferences: preferences.length,
  };
}
