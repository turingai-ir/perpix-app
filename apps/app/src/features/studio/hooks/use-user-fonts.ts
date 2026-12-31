import { useEffect, useState } from "react";

import type { UserFont } from "../model/user-font";
import { registerFont } from "../objects/caption/font-registry";
import {
  listFonts,
  loadFontData,
  removeFont,
  saveFont,
} from "../storage/font-library";

/**
 * The fonts the user has brought, made drawable so their names can be shown in themselves. `fonts` is `null`
 * until the library is read.
 */
export function useUserFonts() {
  const [fonts, setFonts] = useState<UserFont[] | null>(null);

  useEffect(() => {
    let live = true;
    void listFonts().then((library) => {
      if (!live) return;
      setFonts(library);
      for (const font of library) {
        void loadFontData(font.family).then(
          (data) => data && registerFont(font.family, data),
        );
      }
    });
    return () => {
      live = false;
    };
  }, []);

  return {
    fonts,
    /** Takes a font file in. Rejects with `FontRejected` when it cannot be a font here. */
    add: async (file: File): Promise<UserFont> => {
      const font = await saveFont(file);
      setFonts((current) => [
        ...(current ?? []).filter((item) => item.family !== font.family),
        font,
      ]);
      return font;
    },
    remove: async (family: string) => {
      await removeFont(family);
      setFonts((current) =>
        (current ?? []).filter((item) => item.family !== family),
      );
    },
  };
}
