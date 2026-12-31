import type { CaptionObject } from "./caption/caption-model";
import type { CardObject } from "./card/card-model";
import type { IconObject } from "./icon/icon-model";
import type { ImageObject } from "./image/image-model";
import type { TextObject } from "./text/text-model";
import type { VideoObject } from "./video/video-model";

/** Every kind of object the editor knows, as data. Add a kind here, in the registry and in the painters. */
export type DesignObject =
  | CaptionObject
  | CardObject
  | ImageObject
  | IconObject
  | TextObject
  | VideoObject;
