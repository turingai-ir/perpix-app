/*
 * Asset-Only Service Worker for PerPix.
 * Caches ONLY immutable static assets (.wasm, .tflite, .woff2, and content-hashed /assets/*).
 * Never intercepts or caches API calls, auth, SSE, payment, or HTML navigations.
 */

const CACHE_PREFIX = "perpix-assets-";
const CACHE_NAME = `${CACHE_PREFIX}v1`;
const IMMUTABLE_EXT_RE = /\.(?:wasm|tflite|woff2)(?:\?.*)?$/i;

function isCacheableAsset(request) {
  if (request.method !== "GET") return false;
  if (request.mode === "navigate") return false;

  const accept = request.headers.get("accept") || "";
  if (accept.includes("text/event-stream") || accept.includes("text/html")) {
    return false;
  }

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return false;
  }

  if (url.origin !== self.location.origin) return false;
  if (url.pathname.startsWith("/api/") || url.pathname === "/sw.js") {
    return false;
  }

  return url.pathname.startsWith("/assets/") || IMMUTABLE_EXT_RE.test(url.pathname);
}

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (!isCacheableAsset(event.request)) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(event.request);
      if (cached) return cached;

      const response = await fetch(event.request);
      if (response && response.ok && response.type === "basic") {
        // Clone asynchronously so we never block delivering the asset to the page/worker.
        void cache.put(event.request, response.clone()).catch(() => {});
      }
      return response;
    }),
  );
});
