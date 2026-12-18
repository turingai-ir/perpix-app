import { del, keys } from "idb-keyval";

const ASSET_CACHE_PREFIX = "perpix-assets-";
const ASSET_SW_PATH = "/sw.js";

async function removeLegacyOfflineData() {
  const storedKeys = await keys();
  await Promise.all(
    storedKeys
      .filter(
        (key) =>
          typeof key === "string" &&
          (key === "REACT_QUERY_OFFLINE_CACHE" ||
            key.startsWith("file-manager:completion:")),
      )
      .map((key) => del(key)),
  );
}

async function removeLegacyWorkers() {
  if (!("serviceWorker" in navigator)) return;
  const registrations = await navigator.serviceWorker.getRegistrations();
  await Promise.all(
    registrations
      .filter((registration) => {
        const scriptUrl =
          registration.active?.scriptURL ??
          registration.waiting?.scriptURL ??
          registration.installing?.scriptURL ??
          "";
        if (!scriptUrl) return true;
        try {
          return new URL(scriptUrl).pathname !== ASSET_SW_PATH;
        } catch {
          return true;
        }
      })
      .map((registration) => registration.unregister()),
  );
}

async function removeLegacyCaches() {
  if (!("caches" in window)) return;
  const names = await caches.keys();
  await Promise.all(
    names
      .filter((name) => !name.startsWith(ASSET_CACHE_PREFIX))
      .map((name) => caches.delete(name)),
  );
}

/** Cleanup removes legacy offline API caches/workers while keeping the asset-only SW intact. */
export async function cleanupOfflineSupport() {
  await Promise.allSettled([
    removeLegacyWorkers(),
    removeLegacyCaches(),
    removeLegacyOfflineData(),
  ]);
}
