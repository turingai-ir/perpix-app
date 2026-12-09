import { captionFamilies } from "@perpix/caption-renderer";

import { isUserFont } from "../../model/user-font";
import type { DesignObject } from "../design-object";
import { isStudioFont } from "./studio-fonts";

const captionFamilyList = (objects: readonly DesignObject[]): string[] => [
  ...new Set(
    objects.flatMap((object) =>
      object.kind === "caption" ? captionFamilies(object.template) : [],
    ),
  ),
];

/** The fonts the user brought that the captions of a design draw with, each once, in order. */
export const userFontsOf = (objects: readonly DesignObject[]): string[] =>
  captionFamilyList(objects).filter(isUserFont);

/** Built-in sample fonts shipped with Studio that the captions of a design draw with. */
export const studioFontsOf = (objects: readonly DesignObject[]): string[] =>
  captionFamilyList(objects).filter(isStudioFont);
