import { setMatteTargets } from "../services/matte-host";
import {
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type Ref,
  type RefObject,
} from "react";

import type { Background } from "../model/background";
import type { LiveObjectOverride } from "../model/canvas-geometry";
import { EMPTY_DOCUMENT } from "../model/document";
import { hasAnimation } from "../model/animation/pose";
import { paintDocument } from "../model/paint-document";
import { usePlaying, type Playhead } from "../hooks/use-playhead";
import type { DesignObject } from "../objects/registry";
import { videoFrameCount } from "../objects/video/video-display";
import { createDocumentPainter } from "../renderer/document-painter";
import {
  createPixiSurfaceRenderer,
  type PixiSurfaceRenderer,
} from "../renderer/pixi-surface-renderer";
import { previewCaptionFps } from "../services/engine-capability";
import { PERF_WANTED, recordLayerDraw } from "../services/playback-stats";

/** From this many still objects under the moving ones, they are kept as one picture. */
const MIN_STILL = 4;

export type { LiveObjectOverride };

export interface PlaySurfaceHandle {
  readonly canvas: HTMLCanvasElement | null;
  repaint: () => void;
}

interface PlaySurfaceProps {
  ref?: Ref<PlaySurfaceHandle>;
  objects: readonly DesignObject[];
  background: Background;
  duration: number;
  /** The design's own size, in canvas pixels. */
  width: number;
  height: number;
  /** How big the paper is on screen, in CSS pixels. */
  paper: { width: number; height: number };
  pixelRatio: number;
  playhead: Playhead;
  /** Whether clip start/duration controls visibility; when false, all objects are shown. */
  timed: boolean;
  /** Object currently edited inline in DOM, hidden on the canvas so it does not double-paint. */
  editingId?: string | null;
  liveOverrideRef?: RefObject<LiveObjectOverride | null>;
}

const applyLiveState = (
  objects: readonly DesignObject[],
  playing: boolean,
  editingId: string | null | undefined,
  override: LiveObjectOverride | null | undefined,
): DesignObject[] => {
  const result: DesignObject[] = [];
  for (const object of objects) {
    if (object.id === editingId) continue;
    let next = object;
    if (!playing && next.animation) {
      next = { ...next, animation: {} };
    }
    if (override && next.id === override.id) {
      next = {
        ...next,
        x: override.x,
        y: override.y,
        width: override.width,
        height: override.height,
        rotation: override.rotation,
      };
    }
    result.push(next);
  }
  return result;
};

/**
 * The design surface: a GPU-backed PixiJS v8 canvas (with automatic 2D fallback if WebGL is unavailable)
 * that paints the design in paused, scrubbing and playing states from a single scene graph.
 */
export function PlaySurface({
  ref,
  objects,
  background,
  duration,
  width,
  height,
  paper,
  pixelRatio,
  playhead,
  timed,
  editingId = null,
  liveOverrideRef,
}: PlaySurfaceProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const repaintRef = useRef<() => void>(() => {});
  const pixiRef = useRef<PixiSurfaceRenderer | null>(null);
  const [fallback2d, setFallback2d] = useState(false);
  // The GPU draws each object in a box of its own, where glass sees nothing behind it and a glow is cut off:
  // a design with either is drawn on one canvas, as its export is.
  const flat =
    fallback2d || objects.some((object) => "fx" in object && object.fx);
  const [pixiReady, setPixiReady] = useState(0);
  const playing = usePlaying(playhead);
  const pixelWidth = Math.max(1, Math.round(paper.width * pixelRatio));
  const pixelHeight = Math.max(1, Math.round(paper.height * pixelRatio));

  const latest = useRef({
    objects,
    background,
    duration,
    width,
    height,
    pixelWidth,
    pixelHeight,
    playing,
    timed,
    editingId,
  });
  useLayoutEffect(() => {
    latest.current = {
      objects,
      background,
      duration,
      width,
      height,
      pixelWidth,
      pixelHeight,
      playing,
      timed,
      editingId,
    };
  });

  useImperativeHandle(
    ref,
    () => ({
      get canvas() {
        return canvasRef.current;
      },
      repaint: () => repaintRef.current(),
    }),
    [],
  );

  // Initialize PixiJS v8 on a dedicated canvas per effect lifecycle (safe under React StrictMode).
  useEffect(() => {
    if (flat) return;
    const host = hostRef.current;
    if (!host) return;
    const canvas = document.createElement("canvas");
    canvas.dataset.testid = "play-surface";
    canvas.setAttribute("aria-hidden", "true");
    canvas.className = "pointer-events-none block size-full";
    host.appendChild(canvas);
    canvasRef.current = canvas;

    let cancelled = false;
    let renderer: PixiSurfaceRenderer | null = null;
    const init = latest.current;
    void createPixiSurfaceRenderer(
      canvas,
      init.width,
      init.height,
      init.pixelWidth,
      init.pixelHeight,
    )
      .then((created) => {
        if (cancelled) {
          created.dispose();
          return;
        }
        renderer = created;
        pixiRef.current = created;
        setPixiReady((n) => n + 1);
      })
      .catch((error) => {
        console.warn("PixiJS init failed, falling back to 2D canvas:", error);
        if (!cancelled) setFallback2d(true);
      });
    return () => {
      cancelled = true;
      renderer?.dispose();
      pixiRef.current = null;
      if (canvasRef.current === canvas) canvasRef.current = null;
      canvas.remove();
    };
  }, [flat]);

  // The videos some object stands behind are the ones whose people are looked for.
  useEffect(() => {
    setMatteTargets(objects);
  }, [objects]);
  useEffect(() => () => setMatteTargets([]), []);

  // PixiJS render loop & document sync.
  useEffect(() => {
    const renderer = pixiRef.current;
    if (!renderer || flat) return;
    renderer.resize(pixelWidth, pixelHeight, width);
    renderer.setDocument(objects, background, duration, timed);

    const moves = objects.some(
      (object) => object.kind === "caption" || hasAnimation(object),
    );
    const captionFps = previewCaptionFps();
    let seenFrames = -1;
    let seenTick = -1;
    let seenTime = -1;

    const draw = (time: number, force = false) => {
      const frames = videoFrameCount();
      const tick = Math.floor(time * captionFps);
      if (!force) {
        if (playing) {
          if (frames === seenFrames && (!moves || tick === seenTick)) return;
        } else if (frames === seenFrames && time === seenTime) {
          return;
        }
      }
      const videoChanged = frames !== seenFrames;
      seenFrames = frames;
      seenTick = tick;
      seenTime = time;
      const started = PERF_WANTED ? performance.now() : 0;
      renderer.render(
        time,
        playing,
        editingId,
        liveOverrideRef?.current ?? null,
        videoChanged,
      );
      if (PERF_WANTED) recordLayerDraw(performance.now() - started);
    };

    repaintRef.current = () => draw(playhead.time, true);
    draw(playhead.time, true);
    const stop = playhead.subscribe((time) => draw(time, false));
    return () => {
      stop();
      repaintRef.current = () => {};
    };
  }, [
    pixiReady,
    flat,
    objects,
    background,
    duration,
    width,
    pixelWidth,
    pixelHeight,
    playhead,
    playing,
    timed,
    editingId,
    liveOverrideRef,
  ]);

  // Automatic Canvas 2D fallback when WebGL is unavailable (e.g., headless environments).
  useEffect(() => {
    if (!flat) return;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !context) return;
    const scale = pixelWidth / width;
    const baseObjects = applyLiveState(objects, playing, editingId, null);
    const painter = createDocumentPainter(
      { ...EMPTY_DOCUMENT, duration, background, objects: baseObjects },
      { width, height },
      { scale, minStill: MIN_STILL, allVisible: !timed },
    );
    const moves = baseObjects.some(
      (object) => object.kind === "caption" || hasAnimation(object),
    );
    const captionFps = previewCaptionFps();
    let seenFrames = -1;
    let seenTick = -1;
    let seenTime = -1;
    const draw = (time: number, force = false) => {
      const frames = videoFrameCount();
      const tick = Math.floor(time * captionFps);
      if (!force) {
        if (playing) {
          if (frames === seenFrames && (!moves || tick === seenTick)) return;
        } else if (frames === seenFrames && time === seenTime) {
          return;
        }
      }
      seenFrames = frames;
      seenTick = tick;
      seenTime = time;
      const started = PERF_WANTED ? performance.now() : 0;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      const override = liveOverrideRef?.current;
      if (override) {
        paintDocument(
          context,
          {
            ...EMPTY_DOCUMENT,
            duration,
            background,
            objects: applyLiveState(objects, playing, editingId, override),
          },
          { width, height },
          time,
          undefined,
          !timed,
        );
      } else {
        painter.paint(context, time);
      }
      if (PERF_WANTED) recordLayerDraw(performance.now() - started);
    };
    repaintRef.current = () => draw(playhead.time, true);
    draw(playhead.time, true);
    const stop = playhead.subscribe((time) => draw(time, false));
    return () => {
      stop();
      repaintRef.current = () => {};
      painter.dispose();
    };
  }, [
    flat,
    objects,
    background,
    duration,
    width,
    height,
    pixelWidth,
    playhead,
    playing,
    timed,
    editingId,
    liveOverrideRef,
  ]);

  if (!flat) {
    return (
      <div
        ref={hostRef}
        className="pointer-events-none absolute inset-0 size-full"
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      data-testid="play-surface"
      aria-hidden="true"
      width={pixelWidth}
      height={pixelHeight}
      className="pointer-events-none absolute inset-0 size-full"
    />
  );
}
