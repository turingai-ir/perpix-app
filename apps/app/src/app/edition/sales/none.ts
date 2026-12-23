/**
 * Bazaar and Myket builds sell nothing, so the plans and the wallet charge are not in their bundle. The hooks that
 * open them say why instead (`explainNoPurchase`). The stores' own payment will take this file's place.
 */
const nothing = () => Promise.resolve({ default: () => null });

export const loadPricingDialog = nothing;
export const loadWalletChargeFlow = nothing;
