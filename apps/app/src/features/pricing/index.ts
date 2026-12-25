import { lazy } from "react";

import { loadPricingDialog } from "#sales";
import { loadRouteModule } from "@/app/router/dynamic-import-recovery";

export * from "./hooks/pricing-queries";
export * from "./hooks/use-pricing-feature";
export * from "./hooks/use-pricing";
export * from "./model/plan-tiers";
export * from "./model/allowed-models";
export * from "./model/studio-benefits";
export * from "./model/export-limits";
export * from "./model/upgrade-required";
export * from "./hooks/use-plan-tiers";
export * from "./hooks/pricing-state";
export * from "./model/types";

export const PricingFeature = lazy(() => loadRouteModule(loadPricingDialog));
export * from "./hooks/paid-action-guard";
export { SubscriptionNudge } from "./components/subscription-nudge";
