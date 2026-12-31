import type { Painter } from "../objects/base";
import { behindOf } from "./behind-subject";
import type { DesignObject } from "../objects/registry";
import { paintOf } from "../objects/painters";
import { subjectLayer } from "@perpix/caption-renderer";
import { videoFrame } from "../objects/video/video-frames";
import { videoMatte } from "../objects/video/video-mattes";
import { prepareCaptionGaps } from "./caption-gaps";
import { pendingLift } from "./caption-pending";
import type { DesignDocument } from "./document";
import { poseAt } from "./animation/pose";
import { shownPoseAt } from "./animation/shown-pose";
import { isVisibleAt } from "./timeline";
import { DEFAULT_BACKGROUND, paintBackground } from "./background";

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

/**
 * Lays the people of the video `videoId` back over what is painted so far, so an object drawn just before this
 * seems to stand behind them. It follows the video's own place and pose, not the object's. Without a frame or a
 * matte (not made yet, or analysis failed) it draws nothing and the object stays in front. A caption is not
 * given a cutout: it leaves a gap in its words where the subject stands (see `prepareCaptionGaps`).
 */
function paintCutout(
  painter: Painter,
  owner: DesignObject,
  objects: readonly DesignObject[],
  videoId: string,
  time: number,
  duration: number,
  allVisible: boolean,
): void {
  if (owner.kind === "caption") return;
  const video = objects.find((o) => o.id === videoId && o.kind === "video");
  if (!video || (!allVisible && !isVisibleAt(video, time, duration))) return;
  const frame = videoFrame(video.id);
  const matte = videoMatte(video.id);
  if (!frame || !matte) return;
  const pose = poseAt(video, time);
  painter.save();
  painter.globalAlpha = video.opacity * pose.opacity;
  painter.translate(video.x + pose.dx, video.y + pose.dy);
  painter.rotate((video.rotation * Math.PI) / 180);
  if (pose.scale !== 1) painter.scale(pose.scale, pose.scale);
  painter.translate(-video.width / 2, -video.height / 2);
  painter.drawImage(
    subjectLayer(frame, matte, video.width, video.height),
    0,
    0,
    video.width,
    video.height,
  );
  painter.restore();
}

/** Paints `objects`, bottom first, as they are at `time`; the ones that are off at that moment are skipped. */
export function paintObjects(
  painter: Painter,
  objects: readonly DesignObject[],
  time: number,
  duration: number,
  paintObject: PaintObject = paintByKind,
  allVisible = false,
): void {
  prepareCaptionGaps(objects, time, duration, allVisible);
  for (const object of objects) {
    if (!allVisible && !isVisibleAt(object, time, duration)) continue;
    const pose = shownPoseAt(object, objects, time);
    painter.save();
    painter.globalAlpha = object.opacity * pose.opacity;
    painter.translate(
      object.x + pose.dx,
      object.y + pose.dy - pendingLift(object, objects, time),
    );
    painter.rotate((object.rotation * Math.PI) / 180);
    if (pose.scale !== 1) painter.scale(pose.scale, pose.scale);
    painter.translate(-object.width / 2, -object.height / 2);
    paintObject(painter, object, time);
    painter.restore();
    if (behindOf(object)) {
      paintCutout(
        painter,
        object,
        objects,
        behindOf(object)?.videoId ?? "",
        time,
        duration,
        allVisible,
      );
    }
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
  allVisible = false,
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
  paintObjects(
    painter,
    document.objects,
    time,
    document.duration,
    paintObject,
    allVisible,
  );
  painter.restore();
}
