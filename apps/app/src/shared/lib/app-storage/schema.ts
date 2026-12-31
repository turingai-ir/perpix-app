/**
 * Separate IndexedDB databases by lifecycle:
 *  - `perpix-query-cache` — ephemeral server-state snapshots (global version buster, wiped on logout).
 *  - `perpix-prefs`       — device/UI settings (per-key integer version + lazy read-time migrate).
 */
export const QUERY_CACHE_DB_NAME = "perpix-query-cache";
export const QUERY_CACHE_STORE_NAME = "requests";
export const QUERY_CACHE_VERSION = 1;
export const QUERY_CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000;
export const QUERY_WRITE_DEBOUNCE_MS = 250;

export const PREFS_DB_NAME = "perpix-prefs";
export const PREFS_STORE_NAME = "entries";

export interface VersionedRecord<T = unknown> {
  version: number;
  updatedAt: number;
  value: T;
}

/**
 * Never persist auth flows, auth tokens, credentials, API key secrets, or transient checkout payloads.
 * Note: wallet credit balance ("tokens") is allowed — only auth token names are blocked.
 */
export const BLOCKED_QUERY_KEY_RE =
  /\b(auth|login|logout|otp|csrf|refresh|session|credential|credentials|password|secret|api[-_]?keys?|access[-_]?token|refresh[-_]?token|id[-_]?token|csrf[-_]?token)\b|\/payment\/(verify|redirect|checkout)|\/auth\/|\/llm-gateway\/(keys|requests)/i;

export interface PrefDefinition<T = unknown> {
  key: string;
  version: number;
  defaultValue: T;
  /** Optional one-time read from legacy localStorage/sessionStorage before IndexedDB has a value. */
  legacy?: { kind: "local" | "session"; key: string };
  /** Lazy migration run when stored version differs from `version`. Return `undefined` to reset to default. */
  migrate?: (oldValue: unknown, oldVersion: number) => T | undefined;
}

/** Registry of every managed setting, each with its own key and independent version. */
export const PREF_DEFINITIONS = {
  "gallery:sort": {
    key: "gallery:sort",
    version: 1,
    defaultValue: "original",
    legacy: { kind: "session", key: "perpix:gallery-sort" },
  },
  "gallery:compact": {
    key: "gallery:compact",
    version: 1,
    defaultValue: false,
    legacy: { kind: "session", key: "perpix:gallery-compact" },
  },
  "gallery:filter": {
    key: "gallery:filter",
    version: 1,
    defaultValue: "all",
    legacy: { kind: "session", key: "perpix:gallery-filter" },
  },
  "studio:export-quality": {
    key: "studio:export-quality",
    version: 1,
    defaultValue: "high",
    legacy: { kind: "local", key: "studio-v2:export-quality" },
  },
  "studio:content-goal": {
    key: "studio:content-goal",
    version: 1,
    defaultValue: null as string | null,
  },
  "studio:timeline-open": {
    key: "studio:timeline-open",
    version: 1,
    defaultValue: true,
    legacy: { kind: "local", key: "studio-v2:timeline-open" },
  },
  "app:visual-quality": {
    key: "app:visual-quality",
    version: 1,
    defaultValue: "auto",
  },
} as const satisfies Record<string, PrefDefinition>;

export type AppPrefKey = keyof typeof PREF_DEFINITIONS;
