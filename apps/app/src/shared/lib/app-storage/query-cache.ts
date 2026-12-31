import type { QueryClient, QueryKey } from "@tanstack/react-query";
import {
  BLOCKED_QUERY_KEY_RE,
  QUERY_CACHE_MAX_AGE_MS,
  QUERY_CACHE_VERSION,
  QUERY_WRITE_DEBOUNCE_MS,
} from "./schema";
import {
  clearAllRecords,
  deleteRecord,
  listRecords,
  queryCacheStore,
  writeRecord,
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

/** Who is signed in must come from the server on every load, never from what this device saw last. */
const ACCOUNT_IDENTITY_PATH = "/api/v1/user/me";

/**
 * Studio queries that read this device or load code resources: they never go stale, so a restored answer would
 * stop them from running again, losing an unsaved draft or leaving the icons unloaded.
 */
const STUDIO_LOCAL_QUERIES = new Set(["draft", "object-resources"]);

export function isPersistableQueryKey(queryKey: QueryKey): boolean {
  if (queryKey.includes(ACCOUNT_IDENTITY_PATH)) return false;
  if (
    queryKey[0] === "studio-v2" &&
    STUDIO_LOCAL_QUERIES.has(String(queryKey[1]))
  )
    return false;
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

function scheduleWrite(
  queryHash: string,
  payload: PersistedQueryPayload,
): void {
  const existing = pendingWrites.get(queryHash);
  if (existing !== undefined) clearTimeout(existing);

  const timer = setTimeout(() => {
    pendingWrites.delete(queryHash);
    void writeRecord(
      queryCacheStore,
      queryHash,
      QUERY_CACHE_VERSION,
      payload,
      payload.dataUpdatedAt,
    );
  }, QUERY_WRITE_DEBOUNCE_MS);
  pendingWrites.set(queryHash, timer);
}

/**
 * Restores valid, non-expired responses from the dedicated `perpix-query-cache` store.
 * Any record whose version does not match `QUERY_CACHE_VERSION` (buster) or exceeds
 * `QUERY_CACHE_MAX_AGE_MS` is dropped automatically instead of migrated.
 */
export async function hydrateQueryCache(
  queryClient: QueryClient,
): Promise<number> {
  isHydrating = true;
  const now = Date.now();
  let restored = 0;

  try {
    const all = await listRecords<PersistedQueryPayload>(queryCacheStore);
    const staleKeys: string[] = [];

    for (const [key, record] of all) {
      const payload = record?.value;

      if (
        !record ||
        record.version !== QUERY_CACHE_VERSION ||
        !payload ||
        typeof payload.dataUpdatedAt !== "number" ||
        now - payload.dataUpdatedAt > QUERY_CACHE_MAX_AGE_MS ||
        !Array.isArray(payload.queryKey) ||
        !isPersistableQueryKey(payload.queryKey)
      ) {
        staleKeys.push(key);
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

    if (staleKeys.length > 0) {
      await Promise.allSettled(
        staleKeys.map((key) => deleteRecord(queryCacheStore, key)),
      );
    }
  } finally {
    isHydrating = false;
  }

  return restored;
}

/** Subscribes to TanStack Query updates and writes each allowed query independently. */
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

/** Wipes the entire dedicated `perpix-query-cache` store (called on logout / account switch). */
export async function clearPersistedQueryCache(): Promise<void> {
  cancelPendingWrites();
  await clearAllRecords(queryCacheStore);
}
