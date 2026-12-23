import { StrictMode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Provider } from "jotai";

import App from "./app.tsx";
import { initAppAnalytics } from "./init-analytics";
import { router } from "./router/router";
import { recoverFromPreloadErrors } from "./router/dynamic-import-recovery";
import { startVersionCheck } from "./router/version-check";
import { ErrorBoundary } from "@/shared/components/error-boundary";
import AppContextProvider from "@/shared/hooks/app/provider";
import { jotaiStore } from "@/shared/lib/jotai-store";
import { initObservability } from "@/shared/lib/observability";
import { initVisualQuality } from "@/shared/lib/visual-quality";
import { queryClient } from "@/shared/lib/react-query";
import { initAppStorage } from "@/shared/lib/app-storage";
import { initNativeShell, persistCookies } from "@/shared/platform";
import { loadPageSafely, sessionStore } from "@/features/auth";
import { registerAssetServiceWorker } from "@/features/app-runtime/services/register-asset-sw";

initObservability();
recoverFromPreloadErrors();
startVersionCheck();
initVisualQuality();
initAppAnalytics(router);
registerAssetServiceWorker();
void initNativeShell({
  openAtStart: (path) => void router.navigate(path, { replace: true }),
  openWhileRunning: (path) => void loadPageSafely(path),
});
// Every sign-in, refresh and sign-out changes the refresh cookie.
sessionStore.subscribe(() => void persistCookies());
void initAppStorage(queryClient);

const container = document.getElementById("root");

if (!container) {
  throw new Error('Root element with id "root" was not found.');
}

type RootContainer = HTMLElement & { __reactRoot?: Root };

const rootContainer = container as RootContainer;

if (!rootContainer.__reactRoot) {
  rootContainer.__reactRoot = createRoot(rootContainer);
}

const root = rootContainer.__reactRoot;

root.render(
  <StrictMode>
    <ErrorBoundary>
      <Provider store={jotaiStore}>
        <AppContextProvider>
          <App />
        </AppContextProvider>
      </Provider>
    </ErrorBoundary>
  </StrictMode>,
);

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    root.unmount();
    rootContainer.__reactRoot = undefined;
  });
}
