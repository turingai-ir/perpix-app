import { ledger } from "./resource-ledger";

/** Hands `blob` to the browser as a download. */
export function downloadBlob(blob: Blob, name: string) {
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
 * The finished video as a file the phone's share sheet takes, or null where there is none. On a phone a
 * download ends up in Files (iOS) or Downloads; the share sheet offers "Save Video" into Photos and every app.
 * Desktop browsers download instead.
 */
export function shareableFile(blob: Blob, name: string): File | null {
  if (typeof navigator.canShare !== "function") return null;
  if (!window.matchMedia("(pointer: coarse)").matches) return null;
  const file = new File([blob], name, { type: blob.type });
  return navigator.canShare({ files: [file] }) ? file : null;
}

/**
 * Opens the share sheet. It must run inside a tap: the export took too long for the tap that started it to
 * still count. A closed sheet is not a failure; any other refusal falls back to a download.
 */
export async function shareFile(file: File) {
  try {
    await navigator.share({ files: [file] });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") return;
    downloadBlob(file, file.name);
  }
}
