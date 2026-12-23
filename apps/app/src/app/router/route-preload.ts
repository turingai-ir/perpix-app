import { editionPreloads } from "#edition/preload";
import { loadPricingDialog, loadWalletChargeFlow } from "#sales";

import { APP_ROUTES_KEY } from "./routes";
import { setBackgroundPreloading } from "./dynamic-import-recovery";

type NetworkInfo = { saveData?: boolean; effectiveType?: string };

const warmed = new Set<string>();
let idleScheduled = false;

const preloadChunk = (key: string, load: () => Promise<unknown>) => {
  setBackgroundPreloading(true);
  void load()
    .catch(() => {
      warmed.delete(key);
    })
    .finally(() => {
      setBackgroundPreloading(false);
    });
};

const ROUTE_CHUNKS: Record<string, () => Promise<unknown>> = {
  ...editionPreloads.routes,
  [APP_ROUTES_KEY.gallery.path]: () =>
    Promise.all([
      import("@/pages/(app)/gallery/page"),
      import("@/features/gallery/components/gallery-viewer"),
    ]),
  [APP_ROUTES_KEY.profile.root.path]: () =>
    Promise.all([
      import("@/pages/profile/layout"),
      import("@/pages/profile/settings/page"),
      import("@/pages/profile/payments/page"),
      import("@/pages/profile/wallet-transactions/page"),
    ]),
  [APP_ROUTES_KEY.studio.path]: () => import("@/pages/studio/page"),
};

function preloadLazyModals(): void {
  if (warmed.has("modals")) return;
  warmed.add("modals");
  preloadChunk("modals", () =>
    Promise.all([loadPricingDialog(), loadWalletChargeFlow()]),
  );
}

/** Preloads a route's JS chunk and initial query data once (safe to call on pointerDown/focus). */
export function preloadRoute(pathname: string): void {
  const key = Object.keys(ROUTE_CHUNKS).find((route) =>
    route === "/" ? pathname === "/" : pathname.startsWith(route),
  );
  const load = key ? ROUTE_CHUNKS[key] : undefined;
  if (!key || !load || warmed.has(key)) return;
  warmed.add(key);
  preloadChunk(key, load);
}

/** Warms core tabs & modals on idle, then heavy studio editor chunks on fast connections. */
export function scheduleIdleRoutePreload(): void {
  if (import.meta.env.DEV || idleScheduled || typeof window === "undefined") {
    return;
  }
  const connection = (navigator as Navigator & { connection?: NetworkInfo })
    .connection;
  if (connection?.saveData) return;

  idleScheduled = true;
  const warmTier1 = () => {
    editionPreloads.idle.forEach(preloadRoute);
    preloadRoute(APP_ROUTES_KEY.gallery.path);
    preloadRoute(APP_ROUTES_KEY.profile.root.path);
    preloadRoute(APP_ROUTES_KEY.studio.path);
    preloadLazyModals();

    const isFastNetwork =
      !connection?.effectiveType || connection.effectiveType === "4g";
    if (isFastNetwork && !warmed.has("studio-editor")) {
      globalThis.setTimeout(() => {
        warmed.add("studio-editor");
        preloadChunk(
          "studio-editor",
          () => import("@/pages/studio/design/page"),
        );
      }, 4000);
    }
  };

  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(warmTier1, { timeout: 2500 });
  } else {
    globalThis.setTimeout(warmTier1, 1200);
  }
}
