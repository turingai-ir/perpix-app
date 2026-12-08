import { useEffect, useRef } from "react";

import type { Background } from "../model/background";
import { EMPTY_DOCUMENT } from "../model/document";
import { hasAnimation } from "../model/animation/pose";
import type { Playhead } from "../hooks/use-playhead";
import type { DesignObject } from "../objects/registry";
import { videoFrameCount } from "../objects/video/video-display";
import { createDocumentPainter } from "../renderer/document-painter";
import { previewCaptionFps } from "../services/engine-capability";
import { PERF_WANTED, recordLayerDraw } from "../services/playback-stats";

/** From this many still objects under the moving ones, they are kept as one picture. */
const MIN_STILL = 4;

interface PlaySurfaceProps {
  objects: readonly DesignObject[];
  background: Background;
  duration: number;
  /** The design's own size, in canvas pixels. */
  width: number;
  height: number;
  /** How big the paper is on screen, in CSS pixels. */
  paper: { width: number; height: number };
  playhead: Playhead;
}

/**
 * The design while it plays: one plain canvas, the size of the paper on screen, painted by the export's painter,
 * and only when something changed (a video frame, a caption tick, an animation).
 */
export function PlaySurface({
  objects,
  background,
  duration,
  width,
  height,
  paper,
  playhead,
}: PlaySurfaceProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const pixelWidth = Math.max(1, Math.round(paper.width));
  const pixelHeight = Math.max(1, Math.round(paper.height));

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !context) return;
    const scale = pixelWidth / width;
    const painter = createDocumentPainter(
      { ...EMPTY_DOCUMENT, duration, background, objects: [...objects] },
      { width, height },
      // The surface is small, so copying the still objects below the video costs less than painting them.
      { scale, minStill: MIN_STILL },
    );
    const moves = objects.some(
      (object) => object.kind === "caption" || hasAnimation(object),
    );
    const captionFps = previewCaptionFps();
    let seenFrames = -1;
    let seenTick = -1;
    const draw = (time: number) => {
      const frames = videoFrameCount();
      const tick = Math.floor(time * captionFps);
      if (frames === seenFrames && (!moves || tick === seenTick)) return;
      seenFrames = frames;
      seenTick = tick;
      const started = PERF_WANTED ? performance.now() : 0;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      painter.paint(context, time);
      if (PERF_WANTED) recordLayerDraw(performance.now() - started);
    };
    draw(playhead.time);
    const stop = playhead.subscribe(draw);
    return () => {
      stop();
      painter.dispose();
    };
  }, [objects, background, duration, width, height, pixelWidth, playhead]);

  return (
    <canvas
      ref={ref}
      data-testid="play-surface"
      aria-hidden="true"
      width={pixelWidth}
      height={pixelHeight}
      className="pointer-events-none absolute inset-0 size-full"
    />
  );
}
