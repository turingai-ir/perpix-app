import { useEffect } from "react";

import { userFontsOf } from "../objects/caption/caption-fonts";
import { registerFont } from "../objects/caption/font-registry";
import type { DesignObject } from "../objects/registry";
import { loadFontData } from "../storage/font-library";

/**
 * Makes drawable the fonts the design's captions use, from the library of this device. A font the device does not
 * have stays unregistered, and the caption draws with a fallback.
 */
export function useDocumentFonts(objects: readonly DesignObject[]) {
  const wanted = userFontsOf(objects).join(",");
  useEffect(() => {
    for (const family of wanted.split(",").filter(Boolean)) {
      void loadFontData(family).then(
        (data) => data && registerFont(family, data),
      );
    }
  }, [wanted]);
}
