import { ImageSegmenter } from "@mediapipe/tasks-vision";
import type { SubjectMask } from "@perpix/caption-renderer";

import { refineMask } from "./refine-mask";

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
  const smallCtx = small.getContext("2d", { willReadFrequently: false });
  const shrink = (image: Frame): OffscreenCanvas => {
    const longSide = Math.max(image.width, image.height);
    const scale = Math.min(1, MATTE_SIZE / longSide);
    small.width = Math.max(1, Math.round(image.width * scale));
    small.height = Math.max(1, Math.round(image.height * scale));
    smallCtx?.drawImage(image, 0, 0, small.width, small.height);
    return small;
  };
  return {
    segment: (image) => {
      const result = segmenter.segment(shrink(image));
      try {
        const mask = result.confidenceMasks?.[0];
        if (!mask) throw new Error("The segmenter returned no mask");
        const confidence = mask.getAsFloat32Array();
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
