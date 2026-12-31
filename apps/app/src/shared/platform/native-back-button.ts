import { App } from "@capacitor/app";

import { dismissTopOverlay } from "@/shared/hooks/use-back-dismiss";

/** An open dialog, sheet, drawer or menu, as Base UI (`data-open`) and Vaul (`data-state`) mark them. */
const OPEN_POPUP = ["dialog", "alertdialog", "menu", "listbox"]
  .flatMap((role) => [
    `[role=${role}][data-open]`,
    `[role=${role}][data-state=open]`,
  ])
  .join(",");

/**
 * Asks the popup on top to close, by the key all of them already listen to. One that may not be closed now, such as
 * during paid work, stays, and Back does nothing.
 */
function dismissPopup(): boolean {
  if (!document.querySelector(OPEN_POPUP)) return false;
  const target = document.activeElement ?? document.body;
  target.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Escape",
      code: "Escape",
      bubbles: true,
      cancelable: true,
    }),
  );
  return true;
}

/** Android's Back: leaves a full-screen video, closes what is open on top, then goes a page back, then leaves the app running in the background. */
export function handleBackButton(canGoBack: boolean) {
  if (document.fullscreenElement) return void document.exitFullscreen();
  if (dismissPopup() || dismissTopOverlay()) return;
  if (canGoBack) window.history.back();
  else void App.minimizeApp();
}

export function listenToBackButton() {
  return App.addListener("backButton", ({ canGoBack }) =>
    handleBackButton(canGoBack),
  );
}
