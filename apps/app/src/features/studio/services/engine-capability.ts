import { LOW_TIER_SIDE, pickTier, type EngineTier } from "../model/engine-tier";

/** The tier of the device this page runs on. */
export function deviceTier(): EngineTier {
  const memory = (navigator as Navigator & { deviceMemory?: number })
    .deviceMemory;
  return pickTier({ cores: navigator.hardwareConcurrency, memoryGb: memory });
}

/**
 * Whether a video's frames are decoded in a Worker. Only Chromium for now: decoding off the main thread has not
 * been measured on Safari (docs/studio-playback/refactor.md, R6), so it stays on the main thread there.
 */
export function decodesInWorker(): boolean {
  const brands =
    (
      navigator as Navigator & {
        userAgentData?: { brands: { brand: string }[] };
      }
    ).userAgentData?.brands ?? [];
  return (
    brands.some(({ brand }) => brand === "Chromium") &&
    typeof OffscreenCanvas !== "undefined" &&
    typeof VideoDecoder !== "undefined"
  );
}

const CAPTION_FPS = 30;
const LOW_TIER_CAPTION_FPS = 20;

/** How many times a second the editor draws a caption while playing: a weak phone is spared a third of them. */
export const previewCaptionFps = (): number =>
  deviceTier().maxSide <= LOW_TIER_SIDE ? LOW_TIER_CAPTION_FPS : CAPTION_FPS;
