import { FilmStripIcon } from "@phosphor-icons/react";

import type { ObjectDefinition } from "../base";
import { VideoAddPanel } from "./video-add-panel";
import {
  MIN_VIDEO_SIZE,
  retimeVideo,
  videoObjectSchema,
  type VideoObject,
} from "./video-model";
import { VideoProperties } from "./video-properties";

export const videoObjectDefinition: ObjectDefinition<VideoObject> = {
  kind: "video",
  schema: videoObjectSchema,
  transform: { rotate: true, keepRatio: true, minSize: MIN_VIDEO_SIZE },
  live: true,
  retime: retimeVideo,
  describe: (object) => object.source.name,
  Properties: VideoProperties,
  add: {
    category: "elements",
    labelKey: "features.studio.editor.addVideo",
    Icon: FilmStripIcon,
    Panel: VideoAddPanel,
  },
};
