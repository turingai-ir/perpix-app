import { useEffect, useRef, type RefObject } from "react";

import type { PlaySurfaceHandle } from "../components/play-surface";
import { backgroundCss, type Background } from "../model/background";
import type { DesignDocument } from "../model/document";
import { isVisibleAt } from "../model/timeline";
import { hasVideoPicture } from "../objects/video/video-display";
import { saveThumbnail } from "../services/design-thumbnail";
import type { Playhead } from "./use-playhead";

/** The longest side of the picture kept for the list, in pixels. */
const THUMBNAIL_SIDE = 320;
/** The picture is made once the design has been still this long, not at every change. */
const STILL_MS = 2_500;
/** A video's frame takes a moment to decode: how long to wait for it, and how many times. */
const FRAME_WAIT_MS = 600;
const FRAME_TRIES = 10;
/** The playhead is at the start when it is within this many seconds of it. */
const AT_START = 0.05;

interface Input {
  designId: string;
  surfaceRef: RefObject<PlaySurfaceHandle | null>;
  width: number;
  height: number;
  /** How the design is drawn on screen. */
  scale: number;
  objects: DesignDocument["objects"];
  background: Background;
  duration: number;
  /** The playhead the canvas follows, or null while it does not (the timeline is closed). */
  following: Playhead | null;
  /** The editor's own playhead. */
  clock: Playhead;
}

/**
 * Keeps a small picture of the design for the list: the design as it is at its start, taken from the canvas as
 * the user sees it (the first frame of its videos included). The canvas shows the start when the timeline is
 * closed or the playhead is at 0; if an edit is made elsewhere, the picture waits until it is back. It is made
 * when the editor opens and again after each pause in editing.
 */
export function useThumbnailCapture({
  designId,
  surfaceRef,
  width,
  height,
  scale,
  objects,
  background,
  duration,
  following,
  clock,
}: Input) {
  const due = useRef(true);
  const timer = useRef<number>(0);
  // What `attempt` needs now, without making it a new function at every render.
  const latest = useRef({
    designId,
    width,
    height,
    scale,
    objects,
    background,
    duration,
    following,
  });
  useEffect(() => {
    latest.current = {
      designId,
      width,
      height,
      scale,
      objects,
      background,
      duration,
      following,
    };
  });

  const take = () => {
    const source = surfaceRef.current?.canvas;
    const now = latest.current;
    if (
      !source ||
      now.scale <= 0 ||
      source.width === 0 ||
      source.height === 0
    ) {
      return;
    }
    const shown = {
      width: now.width * now.scale,
      height: now.height * now.scale,
    };
    const pixelRatio = Math.min(
      1,
      THUMBNAIL_SIDE / Math.max(shown.width, shown.height),
    );
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(shown.width * pixelRatio));
    canvas.height = Math.max(1, Math.round(shown.height * pixelRatio));
    const context = canvas.getContext("2d");
    if (!context) return;
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (image) => {
        if (!image) return;
        void saveThumbnail(now.designId, {
          image,
          background: backgroundCss(now.background),
        }).catch(() => undefined);
      },
      "image/webp",
      0.8,
    );
  };

  /** Takes the picture if one is due and the canvas shows the start with its videos' frames in. */
  const attempt = (tries: number) => {
    window.clearTimeout(timer.current);
    if (!due.current) return;
    const now = latest.current;
    const atStart = now.following === null || clock.time <= AT_START;
    if (!atStart) return;
    const waiting = now.objects.some(
      (object) =>
        object.kind === "video" &&
        isVisibleAt(object, 0, now.duration) &&
        !hasVideoPicture(object.id),
    );
    // Without the frame the canvas is blank there: better to keep the last picture than to save that over it.
    if (waiting) {
      if (tries < FRAME_TRIES) {
        timer.current = window.setTimeout(
          () => attempt(tries + 1),
          FRAME_WAIT_MS,
        );
      }
      return;
    }
    due.current = false;
    take();
  };

  // A change makes a picture due, taken once the design is still.
  useEffect(() => {
    due.current = true;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => attempt(0), STILL_MS);
    return () => window.clearTimeout(timer.current);
    // `attempt` reads only refs; `offset` is an object made at every render, its two numbers are what matter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [designId, width, height, scale, objects, background]);

  // The timeline closing, or the playhead coming back to the start, is when a picture that waited is taken.
  useEffect(() => {
    if (due.current && following === null) {
      timer.current = window.setTimeout(() => attempt(0), FRAME_WAIT_MS);
    }
    return clock.subscribe((time) => {
      if (due.current && time <= AT_START) {
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => attempt(0), FRAME_WAIT_MS);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [following, clock]);
}
