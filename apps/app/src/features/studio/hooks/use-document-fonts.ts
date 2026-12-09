import { useEffect } from "react";

import { studioFontsOf, userFontsOf } from "../objects/caption/caption-fonts";
import { registerFont } from "../objects/caption/font-registry";
import { loadStudioFontData } from "../objects/caption/studio-fonts";
import type { DesignObject } from "../objects/registry";
import { loadFontData } from "../storage/font-library";

/**
 * Makes drawable the fonts the design's captions use, from the library of this device and
 * Studio's built-in sample fonts. A font the device does not have stays unregistered, and the
 * caption draws with a fallback.
 */
export function useDocumentFonts(objects: readonly DesignObject[]) {
  const wantedUser = userFontsOf(objects).join(",");
  const wantedStudio = studioFontsOf(objects).join(",");
  useEffect(() => {
    for (const family of wantedUser.split(",").filter(Boolean)) {
      void loadFontData(family).then(
        (data) => data && registerFont(family, data),
      );
    }
    for (const family of wantedStudio.split(",").filter(Boolean)) {
      void loadStudioFontData(family).then(
        (data) => data && registerFont(family, data),
      );
    }
  }, [wantedUser, wantedStudio]);
}
