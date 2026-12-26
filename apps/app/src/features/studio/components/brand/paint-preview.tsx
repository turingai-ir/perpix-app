import { useEffect, useRef, useSyncExternalStore } from "react";

import { useDocumentFonts } from "../../hooks/use-document-fonts";
import type { DesignDocument } from "../../model/document";
import { paintDocument } from "../../model/paint-document";
import { drawEpoch } from "../../objects/draw-epoch";
import { subscribeFonts } from "../../objects/caption/font-registry";
import { subscribeImages } from "../../objects/image/image-registry";
import { loadTextFont } from "../../objects/text/text-font";

const subscribe = (listener: () => void) => {
  const fonts = subscribeFonts(listener);
  const images = subscribeImages(listener);
  return () => {
    fonts();
    images();
  };
};

interface PaintPreviewProps {
  document: DesignDocument;
  size: { width: number; height: number };
  /** What the picture shows, for who cannot see it. */
  label: string;
  className?: string;
  /** The moment drawn, in seconds. */
  time?: number;
  /** How sharp it is drawn: pixels along the longer side. */
  pixels?: number;
}

/** The sharpest the preview is drawn, in pixels across. */
const PIXELS = 720;

/** A small picture drawn by the editor's own painters, so it shows what the video will. */
export function PaintPreview({
  document,
  size,
  label,
  className,
  time = 0,
  pixels = PIXELS,
}: PaintPreviewProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const epoch = useSyncExternalStore(subscribe, drawEpoch);
  useDocumentFonts(document.objects);

  useEffect(() => {
    let live = true;
    void loadTextFont().then(() => {
      const canvas = ref.current;
      const context = canvas?.getContext("2d");
      if (!live || !canvas || !context) return;
      const scale = pixels / Math.max(size.width, size.height);
      canvas.width = Math.round(size.width * scale);
      canvas.height = Math.round(size.height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      paintDocument(context, document, size, time);
    });
    return () => {
      live = false;
    };
  }, [document, size, epoch, time, pixels]);

  return (
    <canvas ref={ref} role="img" aria-label={label} className={className} />
  );
}
