import { toast } from "@perpix/ui/components/toast";

import { i18n } from "@/shared/i18n";

/**
 * Bazaar and Myket accept only their own payment for digital goods, and only their own updates. A build for a
 * store (`VITE_APP_STORE`, see docs/ANDROID_STORES.md) therefore sells nothing and never offers an APK.
 */
export type AppStore = "bazaar" | "myket";

export function getAppStore(): AppStore | null {
  const store = import.meta.env.VITE_APP_STORE;
  return store === "bazaar" || store === "myket" ? store : null;
}

export const isStoreBuild = () => getAppStore() !== null;

/** Says why nothing opens. It must not send the user elsewhere to buy: both stores forbid that. */
export const explainNoPurchase = () =>
  toast.info(i18n.t("common.storeNoPurchase"));
