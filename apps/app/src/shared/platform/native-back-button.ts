import { App } from "@capacitor/app";

import { dismissTopOverlay } from "@/shared/hooks/use-back-dismiss";

/** Android's Back: closes the open panel, then goes a page back, then leaves the app running in the background. */
export function handleBackButton(canGoBack: boolean) {
  if (dismissTopOverlay()) return;
  if (canGoBack) window.history.back();
  else void App.minimizeApp();
}

export function listenToBackButton() {
  return App.addListener("backButton", ({ canGoBack }) =>
    handleBackButton(canGoBack),
  );
}
