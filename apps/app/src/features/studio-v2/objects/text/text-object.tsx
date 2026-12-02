import { TextTIcon } from "@phosphor-icons/react";
import { Shape } from "react-konva";

import type { ObjectDefinition } from "../base";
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
  // Drawn by the same function as an export, so the editor and the video show the same text.
  Content: ({ object }) => (
    <Shape
      width={object.width}
      height={object.height}
      sceneFunc={(context) => {
        const painter = context._context;
        painter.save();
        textPainter.paint(painter, object);
        painter.restore();
      }}
    />
  ),
  Properties: TextProperties,
  add: {
    category: "elements",
    labelKey: "features.studioV2.editor.addText",
    Icon: TextTIcon,
    Panel: TextAddPanel,
  },
};
