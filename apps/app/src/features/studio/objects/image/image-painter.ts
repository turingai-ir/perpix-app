import type { ObjectPainter } from "../base";
import type { ImageObject } from "./image-model";
import { imageOf } from "./image-registry";

export const imagePainter: ObjectPainter<ImageObject> = {
  kind: "image",
  paint: (painter, object) => {
    const bitmap = imageOf(object.src);
    if (bitmap) {
      painter.drawImage(bitmap, 0, 0, object.width, object.height);
      return;
    }
    // Not decoded yet, or damaged: the place it takes is shown.
    const line = Math.max(2, object.width / 100);
    painter.save();
    painter.strokeStyle = "rgba(148, 163, 184, 0.9)";
    painter.lineWidth = line;
    painter.setLineDash([line * 4, line * 3]);
    painter.strokeRect(
      line / 2,
      line / 2,
      object.width - line,
      object.height - line,
    );
    painter.restore();
  },
};
