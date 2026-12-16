import type { SchemaSubscriptionKind } from "@/shared/api";

export interface OpenPricingFeatureOptions {
  /** Which plan the sheet sells: content generation (default) or the monthly subtitle plan. */
  kind?: SchemaSubscriptionKind;
  requiredModelNames?: string[];
  requiredScopes?: string[];
}

export interface PricingFeatureApi {
  openPricingFeature: (options?: OpenPricingFeatureOptions) => void;
  closePricingFeature: () => void;
}

export interface PricingFeatureState {
  kind: SchemaSubscriptionKind;
  requiredModelNames: string[];
  open: boolean;
  requiredScopes: string[];
}
