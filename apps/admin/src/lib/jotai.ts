import { createStore } from "jotai";
import { atomWithStorage, createJSONStorage } from "jotai/utils";

import { LocalStorageAdapter, type WebStorage } from "./web-storage";

type SyncStorage<Value> = ReturnType<typeof createJSONStorage<Value>>;

type AtomConfig<T = unknown> = {
  atom: ReturnType<typeof atomWithStorage<T>>;
  key: string;
  defaultValue: T;
  storage: SyncStorage<T>;
};

const atomConfigs = new Map<string, AtomConfig>();

const storageCache = new WeakMap<WebStorage, SyncStorage<unknown>>();

const getDefaultStorage = <Value>(): SyncStorage<Value> => {
  const defaultAdapter = new LocalStorageAdapter();
  if (!storageCache.has(defaultAdapter)) {
    storageCache.set(
      defaultAdapter,
      createSyncJotaiStorage<unknown>(defaultAdapter),
    );
  }
  return storageCache.get(defaultAdapter)! as SyncStorage<Value>;
};

export const createSyncJotaiStorage = <Value>(
  storage: WebStorage = new LocalStorageAdapter(),
) => {
  if (storageCache.has(storage)) {
    return storageCache.get(storage)! as SyncStorage<Value>;
  }

  const jotaiStorage = createJSONStorage<Value>(() => ({
    getItem(key: string) {
      try {
        return storage.get(key) as string | null;
      } catch {
        return null;
      }
    },
    removeItem(key: string) {
      try {
        storage.delete(key);
      } catch {
        /* empty */
      }
    },
    setItem(key: string, newValue: string) {
      try {
        storage.set(key, newValue);
      } catch {
        /* empty */
      }
    },
  }));

  storageCache.set(storage, jotaiStorage as SyncStorage<unknown>);
  return jotaiStorage;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function shallowMerge<T>(target: T, source: T): T {
  if (!isObject(target) || !isObject(source)) {
    return source;
  }
  return { ...target, ...source } as T;
}

export function bootstrapJotai() {
  const store = createStore();

  for (const [key, config] of atomConfigs) {
    try {
      const storedValue = config.storage.getItem(key, config.defaultValue);

      if (storedValue === null || storedValue === undefined) {
        store.set(config.atom, config.defaultValue);
        atomConfigs.delete(key);
        continue;
      }

      if (isObject(config.defaultValue) && isObject(storedValue)) {
        const mergedValue = shallowMerge(config.defaultValue, storedValue);
        store.set(config.atom, mergedValue);
      } else {
        store.set(config.atom, storedValue);
      }
    } catch {
      store.set(config.atom, config.defaultValue);
    }
    atomConfigs.delete(key);
  }

  return store;
}

export const atomWithSyncStorage = <Value>(
  key: string,
  defaultValue: Value,
  storage: SyncStorage<Value> = getDefaultStorage<Value>(),
): ReturnType<typeof atomWithStorage<Value>> => {
  if (atomConfigs.has(key)) {
    return atomConfigs.get(key)!.atom as ReturnType<
      typeof atomWithStorage<Value>
    >;
  }

  const storageAtom = atomWithStorage(key, defaultValue, storage, {
    getOnInit: false,
  });

  // The map holds atoms of every value type; each is read back only under its own key.
  atomConfigs.set(key, {
    atom: storageAtom,
    key,
    defaultValue,
    storage,
  } as unknown as AtomConfig);

  return storageAtom;
};

export const unregisterAtom = (key: string) => {
  atomConfigs.delete(key);
};
