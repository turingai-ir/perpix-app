import { lazy } from "react";

import { loadWalletChargeFlow } from "#sales";
import { loadRouteModule } from "@/app/router/dynamic-import-recovery";

export * from "./hooks/wallet-queries";
export * from "./hooks/use-wallet-charge-dialog";
export * from "./hooks/use-wallet-transactions-page";
export const WalletChargeFlow = lazy(() =>
  loadRouteModule(loadWalletChargeFlow),
);
export { WalletNextStep } from "./components/wallet-next-step";
