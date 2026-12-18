export {
  clearPersistedQueryCache,
  hydrateQueryCache,
  isPersistableQueryKey,
  startQueryCachePersistence,
} from "./app-storage/query-cache";
export { getAppStorageStats as getPersistedQueryCacheStats } from "./app-storage";
