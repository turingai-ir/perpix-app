import { registerFonts } from "../objects/caption/font-registry";
import { registerImages } from "../objects/image/image-registry";
import { loadPainterResources } from "../objects/painters";
import { paintDocument } from "../model/paint-document";
import type { FrameRequest } from "./frame-api";

/** The size of the picture for `request`: the design's proportions, its longest side at most `maxSide`. */
const frameSize = ({ width, height, maxSide }: FrameRequest) => {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
    scale,
  };
};

/** Paints one frame onto an `OffscreenCanvas` and returns it as a bitmap. Runs on any thread. */
export async function renderFrame(request: FrameRequest): Promise<ImageBitmap> {
  await registerFonts(request.fonts);
  await loadPainterResources();
  await registerImages(request.document.objects);
  const { width, height, scale } = frameSize(request);
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("A 2d canvas is not available");
  context.scale(scale, scale);
  paintDocument(context, request.document, request, request.time);
  return canvas.transferToImageBitmap();
}
