import { ImageSegmenter } from "@mediapipe/tasks-vision";
import type { SubjectMask } from "@perpix/caption-renderer";

import { guidedFilter } from "./guided-filter";
import { refineMask } from "./refine-mask";

/** How far the guided filter looks around a pixel (of the 256 pixel mask) and how strong an edge it follows. */
const GUIDE_RADIUS = 4;
const GUIDE_EPSILON = 0.01;

/** The model reads and writes pictures of this side, whatever the video's size. */
export const MATTE_SIZE = 256;

type Frame = ImageBitmap | OffscreenCanvas | HTMLCanvasElement;

export interface Segmenter {
  /** The people in `image` as a mask of `MATTE_SIZE` pixels on its long side. */
  segment: (image: Frame) => SubjectMask;
  close: () => void;
}

/**
 * Loads the person segmenter. The runtime and the model are files of this app
 * (npm package and the repo), never fetched from another origin. The CPU
 * delegate is used on purpose: the model is tiny, and the GPU delegate has
 * returned empty masks without an error on some browsers.
 */
export const createSegmenter = async (): Promise<Segmenter> => {
  const [
    { default: wasmLoaderPath },
    { default: wasmBinaryPath },
    { default: modelAssetPath },
  ] = await Promise.all([
    import("@mediapipe/tasks-vision/vision_wasm_module_internal.js?url"),
    import("@mediapipe/tasks-vision/vision_wasm_module_internal.wasm?url"),
    import("./selfie_segmenter.tflite?url"),
  ]);
  const segmenter = await ImageSegmenter.createFromOptions(
    { wasmLoaderPath, wasmBinaryPath },
    {
      baseOptions: { modelAssetPath, delegate: "CPU" },
      runningMode: "IMAGE",
      outputConfidenceMasks: true,
      outputCategoryMask: false,
    },
  );
  // The mask has the size of what the model is given, so a big frame is shrunk first.
  const small = new OffscreenCanvas(MATTE_SIZE, MATTE_SIZE);
  const smallCtx = small.getContext("2d", { willReadFrequently: true });
  const shrink = (image: Frame): OffscreenCanvas => {
    const longSide = Math.max(image.width, image.height);
    const scale = Math.min(1, MATTE_SIZE / longSide);
    small.width = Math.max(1, Math.round(image.width * scale));
    small.height = Math.max(1, Math.round(image.height * scale));
    smallCtx?.drawImage(image, 0, 0, small.width, small.height);
    return small;
  };
  // The picture the model just saw, as brightness, is what the mask's edges are pulled onto.
  const guided = (confidence: Float32Array, width: number, height: number) => {
    const pixels = smallCtx?.getImageData(0, 0, width, height).data;
    if (!pixels || pixels.length !== width * height * 4) return confidence;
    const guide = new Float32Array(width * height);
    for (let i = 0; i < guide.length; i++) {
      const at = i * 4;
      guide[i] =
        (0.299 * pixels[at] + 0.587 * pixels[at + 1] + 0.114 * pixels[at + 2]) /
        255;
    }
    return guidedFilter(
      guide,
      confidence,
      width,
      height,
      GUIDE_RADIUS,
      GUIDE_EPSILON,
    );
  };
  return {
    segment: (image) => {
      const result = segmenter.segment(shrink(image));
      try {
        const mask = result.confidenceMasks?.[0];
        if (!mask) throw new Error("The segmenter returned no mask");
        const confidence = guided(
          mask.getAsFloat32Array(),
          mask.width,
          mask.height,
        );
        const data = new Uint8Array(confidence.length);
        for (let i = 0; i < confidence.length; i++) {
          data[i] = Math.round(Math.min(1, Math.max(0, confidence[i])) * 255);
        }
        return refineMask({ data, width: mask.width, height: mask.height });
      } finally {
        result.close();
      }
    },
    close: () => segmenter.close(),
  };
};
