import { StarIcon } from "@animateicons/react/lucide";

import type { ObjectDefinition } from "../base";
import { IconAddPanel } from "./icon-add-panel";
import { iconWords, loadIconCatalog } from "./icon-catalog";
import { MIN_ICON_SIZE, iconObjectSchema, type IconObject } from "./icon-model";
import { IconProperties } from "./icon-properties";

export const iconObjectDefinition: ObjectDefinition<IconObject> = {
  kind: "icon",
  schema: iconObjectSchema,
  transform: { rotate: true, keepRatio: true, minSize: MIN_ICON_SIZE },
  load: loadIconCatalog,
  describe: (object) => iconWords(object.icon),
  Properties: IconProperties,
  add: {
    category: "elements",
    labelKey: "features.studio.editor.addIcon",
    Icon: StarIcon,
    Panel: IconAddPanel,
  },
};
