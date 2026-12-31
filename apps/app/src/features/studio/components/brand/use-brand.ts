import { useEffect, useState } from "react";

import { syncSettings } from "../../services/settings-sync";
import { loadBrand, type BrandKit } from "../../storage/brand-kit";

/** The user's kit, read each time `open` turns on: this device's copy at once, then the account's. */
export function useBrand(open: boolean) {
  const [kit, setKit] = useState<BrandKit | null | undefined>(undefined);
  useEffect(() => {
    if (!open) return;
    let live = true;
    const show = async () => {
      const stored = await loadBrand();
      if (live) setKit(stored);
    };
    void show().then(syncSettings).then(show);
    return () => {
      live = false;
    };
  }, [open]);
  return { kit, setKit };
}
