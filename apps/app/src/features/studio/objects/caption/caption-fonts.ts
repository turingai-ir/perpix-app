import { captionFamilies } from "@perpix/caption-renderer";

import { isUserFont } from "../../model/user-font";
import type { DesignObject } from "../design-object";

/** The fonts the user brought that the captions of a design draw with, each once, in order. */
export const userFontsOf = (objects: readonly DesignObject[]): string[] => [
  ...new Set(
    objects.flatMap((object) =>
      object.kind === "caption"
        ? captionFamilies(object.template).filter(isUserFont)
        : [],
    ),
  ),
];
