import type { ObjectPainter } from "../base";
import {
  ICON_VIEWBOX,
  iconPath2D,
  loadIconCatalog,
  loadedIconCatalog,
} from "./icon-catalog";
import type { IconObject } from "./icon-model";

export const iconPainter: ObjectPainter<IconObject> = {
  kind: "icon",
  load: loadIconCatalog,
  paint: (painter, object) => {
    const path = iconPath2D(loadedIconCatalog(), object.icon);
    if (!path) return;
    painter.scale(object.width / ICON_VIEWBOX, object.height / ICON_VIEWBOX);
    painter.fillStyle = object.color;
    painter.fill(path);
  },
};
