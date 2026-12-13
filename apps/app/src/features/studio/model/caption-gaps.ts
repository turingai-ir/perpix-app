import type { PageGap } from "@perpix/caption-renderer";

import { captionPageBand } from "../objects/caption/caption-painter";
import { setCaptionGap } from "../objects/caption/caption-gap";
import type { CaptionObject } from "../objects/caption/caption-model";
import type { DesignObject } from "../objects/registry";
import { videoMatte } from "../objects/video/video-mattes";
import { matteColumns } from "./matte-columns";
import { objectSpaceMap } from "./object-space";
import {
  newGapState,
  stepGap,
  subjectSpan,
  type GapState,
  type Span,
} from "./subject-gap";
import { isVisibleAt } from "./timeline";

/** Room kept beside the subject, in the caption's pixels, so the words do not touch its outline. */
const MARGIN = 10;
/** A subject this much of the caption's width or wider leaves no room for words: no gap. */
const TOO_WIDE = 0.9;

interface Tracked extends GapState {
  /** The band the subject is looked for in, held for the page: the block grows when it wraps, and that must not move the gap. */
  band: { page: number; top: number; bottom: number } | null;
}

const states = new Map<string, Tracked>();

/**
 * The gap, in the caption's pixels, that a subject at `span` (fractions of the video's width) leaves in a caption
 * of width `width`: where the two edges of the subject are at `y`, the middle of the band in the video.
 */
export function gapOfSpan(
  span: Span,
  video: { width: number },
  y: number,
  toCaption: (x: number, y: number) => [number, number],
  width: number,
): PageGap | null {
  const a = toCaption(span.left * video.width, y)[0];
  const b = toCaption(span.right * video.width, y)[0];
  const left = Math.min(a, b) - MARGIN;
  const right = Math.max(a, b) + MARGIN;
  if (right <= 0 || left >= width) return null;
  const gap = { x: (left + right) / 2, width: right - left };
  return gap.width >= width * TOO_WIDE ? null : gap;
}

const targetOf = (
  caption: CaptionObject,
  video: DesignObject,
  time: number,
  band: { top: number; bottom: number },
): PageGap | null => {
  const matte = videoMatte(video.id);
  if (!matte) return null;
  const toVideo = objectSpaceMap(caption, video, time);
  const toCaption = objectSpaceMap(video, caption, time);
  const ys = [
    toVideo(0, band.top)[1],
    toVideo(caption.width, band.top)[1],
    toVideo(0, band.bottom)[1],
    toVideo(caption.width, band.bottom)[1],
  ];
  const top = Math.min(...ys);
  const bottom = Math.max(...ys);
  const span = subjectSpan(
    matteColumns(matte, top / video.height, bottom / video.height),
  );
  if (!span) return null;
  return gapOfSpan(span, video, (top + bottom) / 2, toCaption, caption.width);
};

/**
 * Works out, for every caption that stands behind a video's subject, the strip of its width the subject takes up
 * in the caption's band, and hands it to the caption's painter, which leaves the words out of it. Call it before
 * the design is painted at `time`. Returns the ids of the captions whose strip is another one than before.
 */
export function prepareCaptionGaps(
  objects: readonly DesignObject[],
  time: number,
  duration: number,
  allVisible = false,
): Set<string> {
  const changed = new Set<string>();
  for (const object of objects) {
    if (object.kind !== "caption" || !object.behind) continue;
    const caption = object;
    const video = objects.find(
      (o) => o.id === caption.behind?.videoId && o.kind === "video",
    );
    let gap: PageGap | null = null;
    if (video && (allVisible || isVisibleAt(video, time, duration))) {
      const state = states.get(caption.id) ?? { ...newGapState(), band: null };
      states.set(caption.id, state);
      const now = captionPageBand(caption, time);
      if (now && state.band?.page !== now.page) state.band = now;
      const target = state.band
        ? targetOf(caption, video, time, state.band)
        : null;
      gap = stepGap(state, target, now?.page ?? -1, time);
    }
    if (setCaptionGap(caption.id, gap)) changed.add(caption.id);
  }
  return changed;
}
