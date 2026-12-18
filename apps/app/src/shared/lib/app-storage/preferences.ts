import {
  APP_STORAGE_SCHEMA_VERSION,
  LEGACY_PREF_FALLBACK,
  prefixKey,
  type AppPrefKey,
} from "./schema";
import { deleteEntry, listEntries, makeEnvelope, writeEnvelope } from "./store";

/** Sync in-memory mirror so reads never flicker while writes persist to IndexedDB. */
const memoryPrefs = new Map<string, unknown>();
const prefListeners = new Map<string, Set<() => void>>();

function notify(key: AppPrefKey) {
  const listeners = prefListeners.get(key);
  if (!listeners) return;
  for (const listener of listeners) listener();
}

function readLegacyValue(key: AppPrefKey): string | null {
  const legacy = LEGACY_PREF_FALLBACK[key];
  if (!legacy || typeof window === "undefined") return null;
  try {
    const storage =
      legacy.kind === "local" ? window.localStorage : window.sessionStorage;
    return storage.getItem(legacy.key);
  } catch {
    return null;
  }
}

/** Loads all persisted `pref:*` entries into the synchronous in-memory mirror. */
export async function hydratePreferences(): Promise<number> {
  const all = await listEntries();
  let count = 0;

  for (const [fullKey, envelope] of all) {
    if (!fullKey.startsWith("pref:")) continue;
    if (!envelope || envelope.version !== APP_STORAGE_SCHEMA_VERSION) continue;
    const key = fullKey.slice("pref:".length) as AppPrefKey;
    memoryPrefs.set(key, envelope.value);
    count += 1;
    notify(key);
  }

  return count;
}

/**
 * Reads a preference synchronously from memory (falling back to any legacy
 * localStorage/sessionStorage value once before returning `fallback`).
 */
export function getPref<T>(key: AppPrefKey, fallback: T): T {
  if (memoryPrefs.has(key)) {
    return memoryPrefs.get(key) as T;
  }
  const legacy = readLegacyValue(key);
  if (legacy !== null) {
    if (typeof fallback === "boolean") {
      return (legacy === "1" || legacy === "true") as T;
    }
    return legacy as T;
  }
  return fallback;
}

/** Writes a preference synchronously to memory and persists it to IndexedDB. */
export function setPref<T>(key: AppPrefKey, value: T): void {
  memoryPrefs.set(key, value);
  notify(key);
  void writeEnvelope(prefixKey("pref", key), makeEnvelope("pref", value));
}

export function removePref(key: AppPrefKey): void {
  memoryPrefs.delete(key);
  notify(key);
  void deleteEntry(prefixKey("pref", key));
}

export function subscribePref(key: AppPrefKey, listener: () => void): () => void {
  let set = prefListeners.get(key);
  if (!set) {
    set = new Set();
    prefListeners.set(key, set);
  }
  set.add(listener);
  return () => {
    set?.delete(listener);
  };
}
