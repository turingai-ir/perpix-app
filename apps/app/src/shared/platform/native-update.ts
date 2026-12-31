import { App } from "@capacitor/app";
import { CapacitorHttp } from "@capacitor/core";

import { isSafeExternalUrl } from "@/shared/utils/safe-external-url";

/** Set by hand for each published APK (`public/android.json`). */
const MANIFEST_URL = "https://app.perpixai.ir/android.json";

export function isNewerVersion(candidate: string, current: string): boolean {
  const a = candidate.split(".").map(Number);
  const b = current.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    const difference = (a[i] ?? 0) - (b[i] ?? 0);
    if (difference !== 0) return difference > 0;
  }
  return false;
}

/** The address of a newer APK, or null. */
export async function findNativeUpdate(): Promise<string | null> {
  // Not `fetch`: inside the app this host is answered by the app's own files.
  const { status, data } = await CapacitorHttp.get({
    url: MANIFEST_URL,
    responseType: "json",
  });
  const { version, url } = (data ?? {}) as { version?: unknown; url?: unknown };
  if (status !== 200 || typeof version !== "string") return null;
  if (typeof url !== "string" || !isSafeExternalUrl(url)) return null;
  const installed = await App.getInfo();
  return isNewerVersion(version, installed.version) ? url : null;
}
