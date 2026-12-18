/**
 * Bump when the persisted envelope or stored value shapes change incompatibly.
 * On mismatch, `query:*` entries are purged automatically while `pref:*` entries
 * are kept only when explicitly migrated.
 */
export const APP_STORAGE_SCHEMA_VERSION = 1;

export const APP_STORAGE_DB_NAME = "perpix-app";
export const APP_STORAGE_STORE_NAME = "entries";

export const QUERY_CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000;
export const QUERY_WRITE_DEBOUNCE_MS = 250;

export const META_VERSION_KEY = "meta:schema-version";

export type StorageNamespace = "meta" | "pref" | "query";

export interface StorageEnvelope<T = unknown> {
  version: number;
  namespace: StorageNamespace;
  updatedAt: number;
  value: T;
}

/**
 * Typed preference keys stored inside the unified `pref:*` namespace.
 * Device-wide preferences stay across sign-out; `user:*` / `query:*` entries are wiped.
 */
export type AppPrefKey =
  | "gallery:sort"
  | "gallery:compact"
  | "gallery:filter"
  | "studio:export-quality"
  | "studio:timeline-open"
  | "app:visual-quality"
  | "app:theme";

/** Legacy browser storage keys we read once when migrating a preference into IndexedDB. */
export const LEGACY_PREF_FALLBACK: Partial<
  Record<AppPrefKey, { kind: "local" | "session"; key: string }>
> = {
  "gallery:sort": { kind: "session", key: "perpix:gallery-sort" },
  "gallery:compact": { kind: "session", key: "perpix:gallery-compact" },
  "gallery:filter": { kind: "session", key: "perpix:gallery-filter" },
  "studio:export-quality": { kind: "local", key: "studio-v2:export-quality" },
  "studio:timeline-open": { kind: "local", key: "studio-v2:timeline-open" },
};

/**
 * Never persist auth flows, tokens, credentials, API key secrets, or transient checkout payloads.
 * Note: wallet credit balance ("tokens") is allowed — only auth token names are blocked.
 */
export const BLOCKED_QUERY_KEY_RE =
  /\b(auth|login|logout|otp|csrf|refresh|session|credential|credentials|password|secret|api[-_]?keys?|access[-_]?token|refresh[-_]?token|id[-_]?token|csrf[-_]?token)\b|\/payment\/(verify|redirect|checkout)|\/auth\//i;

export const prefixKey = (namespace: StorageNamespace, key: string): string =>
  `${namespace}:${key}`;
