import { StarIcon } from "@phosphor-icons/react";
import { Path } from "react-konva";

import type { ObjectDefinition } from "../base";
import { IconAddPanel } from "./icon-add-panel";
import {
  ICON_VIEWBOX,
  iconWords,
  loadIconCatalog,
  loadedIconCatalog,
} from "./icon-catalog";
import { MIN_ICON_SIZE, iconObjectSchema, type IconObject } from "./icon-model";
import { IconProperties } from "./icon-properties";

export const iconObjectDefinition: ObjectDefinition<IconObject> = {
  kind: "icon",
  schema: iconObjectSchema,
  transform: { rotate: true, keepRatio: true, minSize: MIN_ICON_SIZE },
  load: loadIconCatalog,
  describe: (object) => iconWords(object.icon),
  Content: ({ object }) => (
    <Path
      data={loadedIconCatalog().path(object.icon) ?? ""}
      fill={object.color}
      scaleX={object.width / ICON_VIEWBOX}
      scaleY={object.height / ICON_VIEWBOX}
    />
  ),
  Properties: IconProperties,
  add: {
    category: "elements",
    labelKey: "features.studioV2.editor.addIcon",
    Icon: StarIcon,
    Panel: IconAddPanel,
  },
};
