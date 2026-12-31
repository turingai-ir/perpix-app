/** Buying through our own bank gateway: the website and the APK we hand out ourselves. */
export const loadPricingDialog = () =>
  import("@/features/pricing/components/pricing");

export const loadWalletChargeFlow = () =>
  import("@/features/wallet/components/wallet-charge-flow").then((module) => ({
    default: module.WalletChargeFlow,
  }));
