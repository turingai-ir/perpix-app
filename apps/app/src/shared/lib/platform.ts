interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
}

type WindowWithCapacitor = Window & {
  Capacitor?: CapacitorGlobal;
};

/** True when running inside a native CapacitorJS WebView shell (iOS / Android). */
export function isNativeCapacitor(): boolean {
  if (typeof window === "undefined") return false;
  const cap = (window as WindowWithCapacitor).Capacitor;
  try {
    return cap?.isNativePlatform?.() === true;
  } catch {
    return false;
  }
}

export function getPlatformKind(): "web" | "native" {
  return isNativeCapacitor() ? "native" : "web";
}

/**
 * True only when the runtime supports SharedArrayBuffer under cross-origin isolation.
 * Always gate multi-threaded WASM on this rather than assuming COOP/COEP headers exist
 * (native Capacitor WKWebView on iOS often lacks crossOriginIsolated).
 */
export function canUseSharedArrayBuffer(): boolean {
  return (
    globalThis.crossOriginIsolated === true &&
    typeof SharedArrayBuffer !== "undefined"
  );
}
