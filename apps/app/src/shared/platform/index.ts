import { isNativeCapacitor } from "@/shared/lib/platform";

/**
 * What the app does through the phone instead of the browser. `@capacitor/*` is imported only in this folder, and
 * only on demand, so the web build never downloads it. Call these inside the native app (`isNativeCapacitor`).
 */
export const saveNativeFile = async (blob: Blob, name: string) =>
  (await import("./native-files")).saveNativeFile(blob, name);

export const shareNativeFile = async (blob: Blob, name: string) =>
  (await import("./native-files")).shareNativeFile(blob, name);

/** Wires the phone's own controls to the app. Does nothing in a browser. */
export async function initNativeShell() {
  if (!isNativeCapacitor()) return;
  await (await import("./native-back-button")).listenToBackButton();
}

export { isNativeCapacitor };
