import {
  PREF_DEFINITIONS,
  type AppPrefKey,
  type PrefDefinition,
  type VersionedRecord,
} from "./schema";
import {
  deleteRecord,
  listRecords,
  prefsStore,
  writeRecord,
} from "./store";

/** Sync in-memory mirror so reads never flicker while writes persist to `perpix-prefs`. */
const memoryPrefs = new Map<string, unknown>();
const prefListeners = new Map<string, Set<() => void>>();

function notify(key: AppPrefKey) {
  const listeners = prefListeners.get(key);
  if (!listeners) return;
  for (const listener of listeners) listener();
}

function readLegacyValue<T>(def: PrefDefinition<T>, fallback: T): T | undefined {
  if (!def.legacy || typeof window === "undefined") return undefined;
  try {
    const storage =
      def.legacy.kind === "local" ? window.localStorage : window.sessionStorage;
    const raw = storage.getItem(def.legacy.key);
    if (raw === null) return undefined;
    if (typeof fallback === "boolean") {
      return (raw === "1" || raw === "true") as T;
    }
    return raw as T;
  } catch {
    return undefined;
  }
}

/**
 * Pure helper for lazy per-key version resolution/migration.
 * Returns the resolved value and whether IndexedDB should be updated.
 */
export function resolveVersionedPref<T>(
  record: VersionedRecord<unknown> | undefined,
  def: PrefDefinition<T>,
): { value: T; needsWrite: boolean } | null {
  if (!record || typeof record.version !== "number") return null;
  if (record.version === def.version) {
    return { value: record.value as T, needsWrite: false };
  }
  if (def.migrate) {
    const migrated = def.migrate(record.value, record.version);
    if (migrated !== undefined) {
      return { value: migrated, needsWrite: true };
    }
  }
  return { value: def.defaultValue, needsWrite: true };
}

/** Loads all `perpix-prefs` entries into memory, running per-key lazy migrations if needed. */
export async function hydratePreferences(): Promise<number> {
  const all = await listRecords(prefsStore);
  let count = 0;

  for (const [key, record] of all) {
    const def = (PREF_DEFINITIONS as Record<string, PrefDefinition>)[key];
    if (!def) continue;

    const resolved = resolveVersionedPref(record, def);
    if (!resolved) continue;

    memoryPrefs.set(key, resolved.value);
    if (resolved.needsWrite) {
      void writeRecord(prefsStore, key, def.version, resolved.value);
    }
    count += 1;
    notify(key as AppPrefKey);
  }

  return count;
}

/** Reads a setting synchronously from memory (falls back to legacy browser storage once, then `fallback`). */
export function getPref<T>(key: AppPrefKey, fallback: T): T {
  if (memoryPrefs.has(key)) {
    return memoryPrefs.get(key) as T;
  }
  const def = PREF_DEFINITIONS[key] as PrefDefinition<T>;
  const legacy = readLegacyValue(def, fallback);
  return legacy !== undefined ? legacy : fallback;
}

/** Saves a setting with its own schema version into the dedicated `perpix-prefs` IndexedDB store. */
export function setPref<T>(key: AppPrefKey, value: T): void {
  const def = PREF_DEFINITIONS[key];
  memoryPrefs.set(key, value);
  notify(key);
  void writeRecord(prefsStore, def.key, def.version, value);
}

export function removePref(key: AppPrefKey): void {
  memoryPrefs.delete(key);
  notify(key);
  void deleteRecord(prefsStore, key);
}

export function subscribePref(key: AppPrefKey, listener: () => void): () => void {
  let listeners = prefListeners.get(key);
  if (!listeners) {
    listeners = new Set();
    prefListeners.set(key, listeners);
  }
  listeners.add(listener);
  return () => {
    listeners?.delete(listener);
  };
}
