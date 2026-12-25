import { useEffect, useState } from "react";

import { loadBrand, type BrandKit } from "../../storage/brand-kit";

/** The kit of this device, read each time `open` turns on. `undefined` while it is being read. */
export function useBrand(open: boolean) {
  const [kit, setKit] = useState<BrandKit | null | undefined>(undefined);
  useEffect(() => {
    if (!open) return;
    let live = true;
    void loadBrand().then((stored) => {
      if (live) setKit(stored);
    });
    return () => {
      live = false;
    };
  }, [open]);
  return { kit, setKit };
}
