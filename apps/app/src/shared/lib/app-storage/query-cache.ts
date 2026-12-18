import type { QueryClient, QueryKey } from "@tanstack/react-query";
import {
  APP_STORAGE_SCHEMA_VERSION,
  BLOCKED_QUERY_KEY_RE,
  prefixKey,
  QUERY_CACHE_MAX_AGE_MS,
  QUERY_WRITE_DEBOUNCE_MS,
} from "./schema";
import {
  clearNamespace,
  deleteEntry,
  listEntries,
  makeEnvelope,
  writeEnvelope,
} from "./store";

interface PersistedQueryPayload {
  queryKey: QueryKey;
  data: unknown;
  dataUpdatedAt: number;
}

const pendingWrites = new Map<string, ReturnType<typeof setTimeout>>();
let isHydrating = false;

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
  return !BLOCKED_QUERY_KEY_RE.test(serialized);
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

function cancelPendingWrites(): void {
  for (const timer of pendingWrites.values()) clearTimeout(timer);
  pendingWrites.clear();
}

function scheduleWrite(queryHash: string, payload: PersistedQueryPayload): void {
  const existing = pendingWrites.get(queryHash);
  if (existing !== undefined) clearTimeout(existing);

  const timer = setTimeout(() => {
    pendingWrites.delete(queryHash);
    void writeEnvelope(
      prefixKey("query", queryHash),
      makeEnvelope("query", payload, payload.dataUpdatedAt),
    );
  }, QUERY_WRITE_DEBOUNCE_MS);
  pendingWrites.set(queryHash, timer);
}

/**
 * Restores valid, non-expired `query:*` entries from the unified IndexedDB store
 * into TanStack Query (stale-while-revalidate).
 */
export async function hydrateQueryCache(
  queryClient: QueryClient,
): Promise<number> {
  isHydrating = true;
  const now = Date.now();
  let restored = 0;

  try {
    const all = await listEntries();
    const expiredKeys: string[] = [];

    for (const [fullKey, envelope] of all) {
      if (!fullKey.startsWith("query:")) continue;
      const payload = envelope?.value as PersistedQueryPayload | undefined;

      if (
        !envelope ||
        envelope.version !== APP_STORAGE_SCHEMA_VERSION ||
        !payload ||
        typeof payload.dataUpdatedAt !== "number" ||
        now - payload.dataUpdatedAt > QUERY_CACHE_MAX_AGE_MS ||
        !Array.isArray(payload.queryKey) ||
        !isPersistableQueryKey(payload.queryKey)
      ) {
        expiredKeys.push(fullKey);
        continue;
      }

      const existingState = queryClient.getQueryState(payload.queryKey);
      if (
        existingState &&
        existingState.dataUpdatedAt >= payload.dataUpdatedAt &&
        existingState.status === "success"
      ) {
        continue;
      }

      queryClient.setQueryData(payload.queryKey, payload.data, {
        updatedAt: payload.dataUpdatedAt,
      });
      restored += 1;
    }

    if (expiredKeys.length > 0) {
      await Promise.allSettled(expiredKeys.map((key) => deleteEntry(key)));
    }
  } finally {
    isHydrating = false;
  }

  return restored;
}

/** Subscribes to TanStack Query updates and writes allowed queries into the unified store. */
export function startQueryCachePersistence(
  queryClient: QueryClient,
): () => void {
  const unsubscribe = queryClient.getQueryCache().subscribe((event) => {
    if (isHydrating) return;
    if (event.type !== "updated") return;
    const query = event.query;
    if (query.state.status !== "success") return;
    if (!isPersistableQueryKey(query.queryKey)) return;
    if (!isCloneableValue(query.state.data)) return;

    scheduleWrite(query.queryHash, {
      queryKey: query.queryKey,
      data: query.state.data,
      dataUpdatedAt: query.state.dataUpdatedAt,
    });
  });

  return () => {
    cancelPendingWrites();
    unsubscribe();
  };
}

/** Clears every persisted `query:*` entry (called on logout / account switch). */
export async function clearPersistedQueryCache(): Promise<void> {
  cancelPendingWrites();
  await clearNamespace("query");
}
