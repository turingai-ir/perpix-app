import { useEffect, type RefObject } from "react";
import type Konva from "konva";

import { backgroundCss, type Background } from "../model/background";
import type { DesignDocument } from "../model/document";
import { saveThumbnail } from "../services/design-thumbnail";

/** The longest side of the picture kept for the list, in pixels. */
const THUMBNAIL_SIDE = 320;
/** The picture is made once the design has been still this long, not at every change. */
const STILL_MS = 2_500;

interface Input {
  designId: string;
  layerRef: RefObject<Konva.Layer | null>;
  width: number;
  height: number;
  /** How the design is drawn on screen, and where its corner is on the stage. */
  scale: number;
  offset: { x: number; y: number };
  objects: DesignDocument["objects"];
  background: Background;
}

/**
 * Keeps a small picture of the design for the list, taken from the canvas as the user sees it (the frame of a
 * video included). It is made when the editor opens and again after each pause in editing.
 */
export function useThumbnailCapture({
  designId,
  layerRef,
  width,
  height,
  scale,
  offset,
  objects,
  background,
}: Input) {
  useEffect(() => {
    const layer = layerRef.current;
    if (!layer || scale <= 0) return;
    const timer = window.setTimeout(() => {
      const shown = { width: width * scale, height: height * scale };
      const pixelRatio = Math.min(
        1,
        THUMBNAIL_SIDE / Math.max(shown.width, shown.height),
      );
      const canvas = layer.toCanvas({
        x: offset.x,
        y: offset.y,
        ...shown,
        pixelRatio,
      });
      canvas.toBlob(
        (image) => {
          if (image) {
            void saveThumbnail(designId, {
              image,
              background: backgroundCss(background),
            }).catch(() => undefined);
          }
        },
        "image/webp",
        0.8,
      );
    }, STILL_MS);
    return () => window.clearTimeout(timer);
    // `offset` is an object made at every render; its two numbers are what matter.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    designId,
    layerRef,
    width,
    height,
    scale,
    offset.x,
    offset.y,
    objects,
    background,
  ]);
}
