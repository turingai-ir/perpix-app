import { isNativeCapacitor } from "@/shared/lib/platform";

const ASSET_SW_URL = "/sw.js";

/** Registers the immutable-asset-only Service Worker on the web in production (never inside native Capacitor). */
export function registerAssetServiceWorker(): void {
  if (!import.meta.env.PROD) return;
  if (isNativeCapacitor()) return;
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

  const register = () => {
    void navigator.serviceWorker
      .register(ASSET_SW_URL, { scope: "/" })
      .catch(() => {
        // Restricted/private contexts may disallow SW registration; fail silently.
      });
  };

  if (document.readyState === "complete") {
    register();
  } else {
    window.addEventListener("load", register, { once: true });
  }
}
