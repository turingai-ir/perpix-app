import { APP_ROUTES_KEY } from "./routes";
import { setBackgroundPreloading } from "./dynamic-import-recovery";
import { queryClient } from "@/shared/lib/react-query";
import {
  dashboardTasksQueryOptions,
  modelsQueryOptions,
} from "@/features/dashboard/model/dashboard-queries";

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

const ROUTE_PRELOADERS: Record<string, () => void> = {
  [APP_ROUTES_KEY.app.path]: () => {
    preloadChunk(APP_ROUTES_KEY.app.path, () => import("@/pages/(app)/page"));
    void queryClient.query(modelsQueryOptions()).catch(() => undefined);
    void queryClient
      .query(dashboardTasksQueryOptions())
      .catch(() => undefined);
  },
  [APP_ROUTES_KEY.generation.image.path]: () => {
    preloadChunk(APP_ROUTES_KEY.generation.image.path, () =>
      import("@/pages/(app)/generation/image/page"),
    );
    void queryClient.query(modelsQueryOptions()).catch(() => undefined);
  },
  [APP_ROUTES_KEY.generation.video.path]: () => {
    preloadChunk(APP_ROUTES_KEY.generation.video.path, () =>
      import("@/pages/(app)/generation/video/page"),
    );
    void queryClient.query(modelsQueryOptions()).catch(() => undefined);
  },
  [APP_ROUTES_KEY.gallery.path]: () => {
    preloadChunk(APP_ROUTES_KEY.gallery.path, () =>
      Promise.all([
        import("@/pages/(app)/gallery/page"),
        import("@/features/gallery/components/gallery-viewer"),
      ]),
    );
  },
  [APP_ROUTES_KEY.profile.root.path]: () => {
    preloadChunk(APP_ROUTES_KEY.profile.root.path, () =>
      Promise.all([
        import("@/pages/profile/layout"),
        import("@/pages/profile/settings/page"),
        import("@/pages/profile/payments/page"),
        import("@/pages/profile/wallet-transactions/page"),
      ]),
    );
  },
  [APP_ROUTES_KEY.studio.path]: () => {
    preloadChunk(APP_ROUTES_KEY.studio.path, () =>
      import("@/pages/studio/page"),
    );
  },
};

function preloadLazyModals(): void {
  if (warmed.has("modals")) return;
  warmed.add("modals");
  preloadChunk("modals", () =>
    Promise.all([
      import("@/features/pricing/components/pricing"),
      import("@/features/wallet/components/wallet-charge-flow"),
    ]),
  );
}

/** Preloads a route's JS chunk and initial query data once (safe to call on pointerDown/focus). */
export function preloadRoute(pathname: string): void {
  const key = Object.keys(ROUTE_PRELOADERS).find((route) =>
    route === "/" ? pathname === "/" : pathname.startsWith(route),
  );
  if (!key || warmed.has(key)) return;
  warmed.add(key);
  ROUTE_PRELOADERS[key]?.();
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
    preloadRoute(APP_ROUTES_KEY.generation.image.path);
    preloadRoute(APP_ROUTES_KEY.generation.video.path);
    preloadRoute(APP_ROUTES_KEY.gallery.path);
    preloadRoute(APP_ROUTES_KEY.profile.root.path);
    preloadRoute(APP_ROUTES_KEY.studio.path);
    preloadLazyModals();

    const isFastNetwork =
      !connection?.effectiveType || connection.effectiveType === "4g";
    if (isFastNetwork && !warmed.has("studio-editor")) {
      globalThis.setTimeout(() => {
        warmed.add("studio-editor");
        preloadChunk("studio-editor", () =>
          import("@/pages/studio/design/page"),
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
