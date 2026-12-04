import type { ComponentType } from "react";
import {
  PaintBucketIcon,
  ShapesIcon,
  type IconProps,
} from "@phosphor-icons/react";

/** A group of tools in the dock's first level. */
export interface ToolCategory {
  id: "elements" | "background";
  /** The message key of its label. */
  labelKey: string;
  Icon: ComponentType<IconProps>;
}

export type ToolCategoryId = ToolCategory["id"];

/** In the order the dock shows them. A kind of object says which one its add tool belongs to. */
export const TOOL_CATEGORIES: readonly ToolCategory[] = [
  {
    id: "elements",
    labelKey: "features.studioV2.dock.categories.elements",
    Icon: ShapesIcon,
  },
  {
    id: "background",
    labelKey: "features.studioV2.dock.categories.background",
    Icon: PaintBucketIcon,
  },
];
