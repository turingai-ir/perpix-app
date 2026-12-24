import {
  isNativeCapacitor,
  saveNativeFile,
  shareNativeFile,
  type FileDelivery,
} from "@/shared/platform";
import { ledger } from "./resource-ledger";

/** Hands `blob` to the browser as a download. */
function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const release = ledger.open("object-url");
  const link = Object.assign(document.createElement("a"), {
    href: url,
    download: name,
  });
  link.click();
  // The browser has taken what it needs once the click has been handled.
  setTimeout(() => {
    URL.revokeObjectURL(url);
    release();
  }, 0);
}

/**
 * Keeps `blob` on the device. The native app copies it to the phone's gallery or Downloads and resolves to
 * "saved" once it is there; a browser shows its own download, so there is nothing to confirm.
 */
export async function saveFile(
  blob: Blob,
  name: string,
): Promise<FileDelivery> {
  if (isNativeCapacitor()) return saveNativeFile(blob, name);
  downloadBlob(blob, name);
  return "handed-over";
}

/**
 * The finished video as a file the device's share sheet takes, or null where there is none. On a phone the sheet
 * offers "Save Video" into Photos and every app (Instagram, Telegram, WhatsApp); a browser with no share sheet for
 * files has the download only.
 */
export function shareableFile(blob: Blob, name: string): File | null {
  // The native app has its own sheet: Android's WebView has no `navigator.share`.
  if (isNativeCapacitor()) return new File([blob], name, { type: blob.type });
  if (typeof navigator.canShare !== "function") return null;
  const file = new File([blob], name, { type: blob.type });
  return navigator.canShare({ files: [file] }) ? file : null;
}

/**
 * Opens the share sheet. It must run inside a tap: the export took too long for the tap that started it to
 * still count. A closed sheet is not a failure; any other refusal falls back to a download.
 */
export async function shareFile(file: File): Promise<FileDelivery> {
  if (isNativeCapacitor()) return shareNativeFile(file, file.name);
  try {
    await navigator.share({ files: [file], title: file.name });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return "cancelled";
    }
    downloadBlob(file, file.name);
  }
  return "handed-over";
}
