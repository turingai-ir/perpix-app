import type { QueryClient, QueryKey } from "@tanstack/react-query";
import { clear, createStore, del, entries, set } from "idb-keyval";

const DB_NAME = "perpix-query-cache";
const STORE_NAME = "requests";
const CACHE_VERSION = 1;
const MAX_AGE_MS = 24 * 60 * 60 * 1000;
const WRITE_DEBOUNCE_MS = 250;

/** Never persist tokens, credentials, auth flows, API key secrets, or transient checkout payloads. */
const BLOCKED_KEY_RE =
  /\b(auth|login|logout|otp|csrf|refresh|session|credential|credentials|password|secret|api[-_]?keys?|access[-_]?token|refresh[-_]?token|id[-_]?token|csrf[-_]?token)\b|\/payment\/(verify|redirect|checkout)|\/auth\//i;

interface PersistedQueryEntry {
  version: number;
  queryKey: QueryKey;
  data: unknown;
  dataUpdatedAt: number;
  savedAt: number;
}

const store =
  typeof indexedDB !== "undefined" ? createStore(DB_NAME, STORE_NAME) : null;

const pendingWrites = new Map<string, ReturnType<typeof setTimeout>>();

const serializeKey = (queryKey: QueryKey): string => {
  try {
    return JSON.stringify(queryKey);
  } catch {
    return "";
  }
};

export function isPersistableQueryKey(queryKey: QueryKey): boolean {
  const serialized = serializeKey(queryKey);
  if (!serialized) return false;
  return !BLOCKED_KEY_RE.test(serialized);
}

function isCloneableValue(value: unknown): boolean {
  if (value === undefined) return false;
  try {
    structuredClone(value);
    return true;
  } catch {
    return false;
  }
}

function scheduleWrite(queryHash: string, entry: PersistedQueryEntry): void {
  if (!store) return;
  const existing = pendingWrites.get(queryHash);
  if (existing !== undefined) clearTimeout(existing);

  const timer = setTimeout(() => {
    pendingWrites.delete(queryHash);
    void set(queryHash, entry, store).catch(() => {
      // Ignore storage quota or private-mode IndexedDB failures.
    });
  }, WRITE_DEBOUNCE_MS);
  pendingWrites.set(queryHash, timer);
}

function cancelPendingWrites(): void {
  for (const timer of pendingWrites.values()) clearTimeout(timer);
  pendingWrites.clear();
}

/**
 * Restores valid, non-expired cached responses from IndexedDB into TanStack Query
 * so returning users see UI instantly while stale queries revalidate in the background.
 */
let isHydrating = false;

export async function hydrateQueryCache(
  queryClient: QueryClient,
): Promise<number> {
  if (!store) return 0;
  isHydrating = true;
  const now = Date.now();
  let restored = 0;

  try {
    const allEntries = await entries<string, PersistedQueryEntry>(store);
    const expiredKeys: string[] = [];

    for (const [key, entry] of allEntries) {
      if (
        !entry ||
        entry.version !== CACHE_VERSION ||
        typeof entry.dataUpdatedAt !== "number" ||
        now - entry.dataUpdatedAt > MAX_AGE_MS ||
        !Array.isArray(entry.queryKey) ||
        !isPersistableQueryKey(entry.queryKey)
      ) {
        expiredKeys.push(key);
        continue;
      }

      const existingState = queryClient.getQueryState(entry.queryKey);
      if (
        existingState &&
        existingState.dataUpdatedAt >= entry.dataUpdatedAt &&
        existingState.status === "success"
      ) {
        continue;
      }

      queryClient.setQueryData(entry.queryKey, entry.data, {
        updatedAt: entry.dataUpdatedAt,
      });
      restored += 1;
    }

    if (expiredKeys.length > 0) {
      await Promise.allSettled(expiredKeys.map((key) => del(key, store)));
    }
  } catch {
    // Private browsing or blocked IndexedDB must never break app startup.
  } finally {
    isHydrating = false;
  }

  return restored;
}

/** Subscribes to TanStack Query cache events and mirrors allowed responses into IndexedDB. */
export function startQueryCachePersistence(
  queryClient: QueryClient,
): () => void {
  if (!store) return () => {};

  const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
    if (isHydrating) return;
    if (event.type !== "updated") return;
    const query = event.query;
    if (query.state.status !== "success") return;
    if (!isPersistableQueryKey(query.queryKey)) return;
    if (!isCloneableValue(query.state.data)) return;

    scheduleWrite(query.queryHash, {
      version: CACHE_VERSION,
      queryKey: query.queryKey,
      data: query.state.data,
      dataUpdatedAt: query.state.dataUpdatedAt,
      savedAt: Date.now(),
    });
  });

  return () => {
    cancelPendingWrites();
    unsubscribe();
  };
}

/** Clears every persisted API response from IndexedDB (called on logout / session change). */
export async function clearPersistedQueryCache(): Promise<void> {
  cancelPendingWrites();
  if (!store) return;
  try {
    await clear(store);
  } catch {
    // Ignore storage errors on sign-out.
  }
}

/** Returns summary info about the unified IndexedDB query cache. */
export async function getPersistedQueryCacheStats(): Promise<{
  version: number;
  count: number;
}> {
  if (!store) return { version: CACHE_VERSION, count: 0 };
  try {
    const all = await entries(store);
    return { version: CACHE_VERSION, count: all.length };
  } catch {
    return { version: CACHE_VERSION, count: 0 };
  }
}
