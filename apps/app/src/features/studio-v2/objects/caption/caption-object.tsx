import type { ObjectDefinition } from "../base";
import { PainterShape } from "../painter-shape";
import { CaptionProperties } from "./caption-properties";
import {
  MIN_CAPTION_SIZE,
  captionObjectSchema,
  retimeCaption,
  type CaptionObject,
} from "./caption-model";
import { captionPainter } from "./caption-painter";

export const captionObjectDefinition: ObjectDefinition<CaptionObject> = {
  kind: "caption",
  schema: captionObjectSchema,
  transform: { rotate: false, keepRatio: true, minSize: MIN_CAPTION_SIZE },
  live: captionPainter.live,
  retime: retimeCaption,
  load: captionPainter.load,
  describe: (object) =>
    object.words
      .slice(0, 4)
      .map((word) => word.text)
      .join(" "),
  Properties: CaptionProperties,
  Content: ({ object }) => (
    <PainterShape object={object} painter={captionPainter} />
  ),
};
