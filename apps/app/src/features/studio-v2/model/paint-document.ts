import type { Painter } from "../objects/base";
import type { DesignObject } from "../objects/registry";
import { paintOf } from "../objects/painters";
import type { DesignDocument } from "./document";
import { poseAt } from "./animation/pose";
import { isVisibleAt } from "./timeline";
import { DEFAULT_BACKGROUND, paintBackground } from "./background";

/** The paper is artwork, not UI, so it is white in every theme. */
export const PAPER_COLOR = "#ffffff";

const paintByKind = (
  painter: Painter,
  object: DesignObject,
  time: number,
): void => paintOf(object).paint(painter, object, time);

type PaintObject = (
  painter: Painter,
  object: DesignObject,
  time: number,
) => void;

/** Paints `objects`, bottom first, as they are at `time`; the ones that are off at that moment are skipped. */
export function paintObjects(
  painter: Painter,
  objects: readonly DesignObject[],
  time: number,
  duration: number,
  paintObject: PaintObject = paintByKind,
): void {
  for (const object of objects) {
    if (!isVisibleAt(object, time, duration)) continue;
    const pose = poseAt(object, time);
    painter.save();
    painter.globalAlpha = object.opacity * pose.opacity;
    painter.translate(object.x + pose.dx, object.y + pose.dy);
    painter.rotate((object.rotation * Math.PI) / 180);
    if (pose.scale !== 1) painter.scale(pose.scale, pose.scale);
    painter.translate(-object.width / 2, -object.height / 2);
    paintObject(painter, object, time);
    painter.restore();
  }
}

/** Whatever hangs over the paper's edge is not part of the picture. */
export function clipToPaper(
  painter: Painter,
  size: { width: number; height: number },
): void {
  painter.beginPath();
  painter.rect(0, 0, size.width, size.height);
  painter.clip();
}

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
  paintObject: PaintObject = paintByKind,
): void {
  painter.save();
  // A document from before backgrounds (an old test, a stored export request) is on white.
  paintBackground(
    painter,
    document.background ?? DEFAULT_BACKGROUND,
    size.width,
    size.height,
  );
  clipToPaper(painter, size);
  paintObjects(painter, document.objects, time, document.duration, paintObject);
  painter.restore();
}
