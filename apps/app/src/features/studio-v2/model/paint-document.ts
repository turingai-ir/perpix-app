import type { Painter } from "../objects/base";
import { paintOf } from "../objects/painters";
import type { DesignDocument } from "./document";
import { isVisibleAt } from "./timeline";

/** The paper is artwork, not UI, so it is white in every theme. */
export const PAPER_COLOR = "#ffffff";

/**
 * Paints the design as it is at `time`: the paper, then every object that is on at that moment, bottom first.
 * `width` and `height` are the design's own size in canvas pixels; the painter is scaled to fit its target by
 * the caller. It uses only the `Painter` API, so it runs on the page and in a worker alike.
 */
export function paintDocument(
  painter: Painter,
  document: DesignDocument,
  size: { width: number; height: number },
  time: number,
): void {
  painter.save();
  painter.fillStyle = PAPER_COLOR;
  painter.fillRect(0, 0, size.width, size.height);
  // Whatever hangs over the paper's edge is not part of the picture.
  painter.beginPath();
  painter.rect(0, 0, size.width, size.height);
  painter.clip();

  for (const object of document.objects) {
    if (!isVisibleAt(object, time, document.duration)) continue;
    painter.save();
    painter.translate(object.x, object.y);
    painter.rotate((object.rotation * Math.PI) / 180);
    painter.translate(-object.width / 2, -object.height / 2);
    paintOf(object).paint(painter, object);
    painter.restore();
  }
  painter.restore();
}
