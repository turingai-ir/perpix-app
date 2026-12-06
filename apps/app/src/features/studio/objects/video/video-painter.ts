import type { ObjectPainter } from "../base";
import { videoFrame } from "./video-frames";
import type { VideoObject } from "./video-model";

/** What stands in for a video whose frame is not there (not decoded yet, or the file is missing). */
const PLACEHOLDER = "#1f1f23";

export const videoPainter: ObjectPainter<VideoObject> = {
  kind: "video",
  live: true,
  paint: (painter, object) => {
    const frame = videoFrame(object.id);
    if (frame) {
      painter.drawImage(frame, 0, 0, object.width, object.height);
      return;
    }
    painter.fillStyle = PLACEHOLDER;
    painter.fillRect(0, 0, object.width, object.height);
  },
};
