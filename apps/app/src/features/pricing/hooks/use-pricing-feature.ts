import { useCallback } from "react";
import { useSetAtom } from "jotai";

import { edition } from "#edition";

import { trackEvent } from "@/shared/lib/analytics";
import { explainNoPurchase, isStoreBuild } from "@/shared/lib/app-store";

import {
  initialPricingFeatureState,
  pricingFeatureAtom,
} from "./pricing-state";
import type {
  OpenPricingFeatureOptions,
  PricingFeatureApi,
} from "../model/types";

export function usePricingFeature(): PricingFeatureApi {
  const setPricingFeature = useSetAtom(pricingFeatureAtom);

  const openPricingFeature = useCallback(
    (options?: OpenPricingFeatureOptions) => {
      if (isStoreBuild()) {
        explainNoPurchase();
        return;
      }
      const inStudio =
        typeof window !== "undefined" &&
        window.location.pathname.startsWith("/studio");
      const kind = options?.kind ?? (inStudio ? "caption" : "core");
      if (!edition.planKinds.includes(kind)) {
        // What was required belongs to a product this edition does not have.
        trackEvent(`pricing_open:${edition.planKinds[0]}`);
        setPricingFeature({
          open: true,
          kind: edition.planKinds[0],
          requiredModelNames: [],
          requiredScopes: [],
        });
        return;
      }
      trackEvent(`pricing_open:${kind}`);
      setPricingFeature({
        open: true,
        kind,
        requiredModelNames: options?.requiredModelNames ?? [],
        requiredScopes: options?.requiredScopes ?? [],
      });
    },
    [setPricingFeature],
  );

  const closePricingFeature = useCallback(() => {
    setPricingFeature(initialPricingFeatureState);
  }, [setPricingFeature]);

  return {
    openPricingFeature,
    closePricingFeature,
  };
}
