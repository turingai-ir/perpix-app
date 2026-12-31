import { isNativeCapacitor } from "@/shared/lib/platform";

import type { AppLinkHandlers } from "./native-links";

export type { FileDelivery } from "./native-files";
export type { NativeMediaEntry } from "./native-media";

/**
 * What the app does through the phone instead of the browser. `@capacitor/*` is imported only in this folder, and
 * only on demand, so the web build never downloads it. Call these inside the native app (`isNativeCapacitor`).
 */
export const saveNativeFile = async (blob: Blob, name: string) =>
  (await import("./native-files")).saveNativeFile(blob, name);

export const shareNativeFile = async (blob: Blob, name: string) =>
  (await import("./native-files")).shareNativeFile(blob, name);

export const startNativeDownload = async (url: string) =>
  (await import("./native-download")).startNativeDownload(url);

/** Opens the phone's browser, also for an address on this host, which the app would answer from its own files. */
export const openInBrowser = async (url: string) =>
  (await import("./native-browser")).openInBrowser(url);

/** Does nothing in a browser, which looks after its own cookies. */
export async function persistCookies() {
  if (!isNativeCapacitor()) return;
  await (await import("./native-cookies")).persistCookies();
}

type AppWindow = Window & {
  perpixMedia?: unknown;
  Capacitor?: { isPluginAvailable?: (name: string) => boolean };
};

/** The app's own files for the user's media, or null in a browser and in an app older than the library. */
export async function loadNativeMedia() {
  if (!isNativeCapacitor()) return null;
  const { Capacitor } = window as AppWindow;
  if (!Capacitor?.isPluginAvailable?.("MediaLibrary")) return null;
  return import("./native-media");
}

/** Whether the phone's WebView can hand the library a file's bytes; an old one cannot. */
export const canWriteNativeMedia = () =>
  isNativeCapacitor() && (window as AppWindow).perpixMedia !== undefined;

/** The phone's own video codecs, or null where only the browser's are there. */
export async function loadNativeConverter() {
  if (!canWriteNativeMedia()) return null;
  const { Capacitor } = window as AppWindow;
  if (!Capacitor?.isPluginAvailable?.("VideoConverter")) return null;
  return import("./native-converter");
}

/** The Android release to offer the user, or null when this one is the latest. */
export const findNativeUpdate = async () =>
  (await import("./native-update")).findNativeUpdate();

/** Wires the phone's own controls to the app. Does nothing in a browser. */
export async function initNativeShell(links: AppLinkHandlers) {
  if (!isNativeCapacitor()) return;
  const [
    { listenToBackButton },
    { listenToAppLinks },
    { matchSystemBarsToTheme },
  ] = await Promise.all([
    import("./native-back-button"),
    import("./native-links"),
    import("./native-system-bars"),
  ]);
  matchSystemBarsToTheme();
  await Promise.all([listenToBackButton(), listenToAppLinks(links)]);
}

export { isNativeCapacitor };
