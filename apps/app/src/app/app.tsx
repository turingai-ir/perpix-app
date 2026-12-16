import { Suspense, useState } from "react";
import { useAtomValue } from "jotai";
import { RouterProvider } from "react-router";
import { DirectionProvider } from "@base-ui/react/direction-provider";

import { queryClient } from "@/shared/lib/react-query";
import { router } from "@/app/router/router";
import { Toaster as KitToaster } from "@perpix/ui/components/toast";
import { RuntimeCleanup } from "@/features/app-runtime";
import { LazyModalFallback } from "@/shared/components/lazy-modal-fallback";
import { BootSplash } from "@/features/boot-splash";
import { PricingFeature, pricingFeatureAtom } from "@/features/pricing";
import { QueryClientProvider } from "@tanstack/react-query";

import "@/app/private-data";
import "./styles/globals.css";
import "./styles/tailwind.css";

function App() {
  const { open: pricingOpen } = useAtomValue(pricingFeatureAtom);
  const [pricingWasOpened, setPricingWasOpened] = useState(false);

  if (pricingOpen && !pricingWasOpened) setPricingWasOpened(true);

  return (
    <>
      <DirectionProvider direction="rtl">
        <QueryClientProvider client={queryClient}>
          <KitToaster />
          <RuntimeCleanup />
          <Suspense fallback={pricingOpen ? <LazyModalFallback /> : null}>
            {pricingWasOpened && <PricingFeature />}
          </Suspense>
          <RouterProvider router={router} />
          <BootSplash router={router} />
        </QueryClientProvider>
      </DirectionProvider>
    </>
  );
}

export default App;
