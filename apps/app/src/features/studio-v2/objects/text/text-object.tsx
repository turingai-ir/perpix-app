import { TextTIcon } from "@phosphor-icons/react";

import type { ObjectDefinition } from "../base";
import { PainterShape } from "../painter-shape";
import { TextAddPanel } from "./text-add-panel";
import { MIN_TEXT_SIZE, textObjectSchema, type TextObject } from "./text-model";
import { textPainter } from "./text-painter";
import { TextProperties } from "./text-properties";

export const textObjectDefinition: ObjectDefinition<TextObject> = {
  kind: "text",
  schema: textObjectSchema,
  transform: { rotate: true, keepRatio: false, minSize: MIN_TEXT_SIZE },
  load: textPainter.load,
  describe: (object) => object.text.split("\n")[0] ?? "",
  Content: ({ object }) => (
    <PainterShape object={object} painter={textPainter} />
  ),
  Properties: TextProperties,
  add: {
    category: "elements",
    labelKey: "features.studioV2.editor.addText",
    Icon: TextTIcon,
    Panel: TextAddPanel,
  },
};
