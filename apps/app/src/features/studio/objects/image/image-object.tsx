import type { ObjectDefinition } from "../base";
import {
  MIN_IMAGE_SIZE,
  imageObjectSchema,
  type ImageObject,
} from "./image-model";

/** A picture is only made by the brand kit, so it has no add panel of its own. */
export const imageObjectDefinition: ObjectDefinition<ImageObject> = {
  kind: "image",
  schema: imageObjectSchema,
  transform: { rotate: true, keepRatio: true, minSize: MIN_IMAGE_SIZE },
  describe: (object) => object.name,
};
