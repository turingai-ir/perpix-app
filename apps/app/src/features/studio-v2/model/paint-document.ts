import type { Painter } from "../objects/base";
import type { DesignObject } from "../objects/registry";
import { paintOf } from "../objects/painters";
import type { DesignDocument } from "./document";
import { poseAt } from "./animation/pose";
import { isVisibleAt } from "./timeline";

/** The paper is artwork, not UI, so it is white in every theme. */
export const PAPER_COLOR = "#ffffff";

const paintByKind = (painter: Painter, object: DesignObject): void =>
  paintOf(object).paint(painter, object);

/**
 * Paints the design as it is at `time`: the paper, then every object that is on at that moment, bottom first.
 * `width` and `height` are the design's own size in canvas pixels; the painter is scaled to fit its target by
 * the caller. It uses only the `Painter` API, so it runs on the page and in a worker alike. `paintObject` is how
 * one object's own picture is drawn; a test gives its own.
 */
export function paintDocument(
  painter: Painter,
  document: DesignDocument,
  size: { width: number; height: number },
  time: number,
  paintObject = paintByKind,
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
    const pose = poseAt(object, time);
    painter.save();
    painter.globalAlpha = object.opacity * pose.opacity;
    painter.translate(object.x + pose.dx, object.y + pose.dy);
    painter.rotate((object.rotation * Math.PI) / 180);
    if (pose.scale !== 1) painter.scale(pose.scale, pose.scale);
    painter.translate(-object.width / 2, -object.height / 2);
    paintObject(painter, object);
    painter.restore();
  }
  painter.restore();
}
