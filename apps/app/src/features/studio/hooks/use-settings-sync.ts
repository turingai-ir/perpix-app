import { useEffect } from "react";

import { syncSettings } from "../services/settings-sync";

/** Brings the account's studio settings to this device when a studio page opens. */
export function useSettingsSync() {
  useEffect(() => {
    void syncSettings();
  }, []);
}
