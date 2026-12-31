import { executeCommands } from "./canvas-executor";
import {
  CaptionRenderer,
  type CaptionPageHit,
  type CaptionWordHit,
} from "./renderer";
export type { CaptionPageHit, CaptionWordHit };
import { fadeAroundGap } from "./gap-fade";
import type { PageGap } from "./page-layout";
import type { CaptionTemplate } from "./template";
import type { CaptionWord } from "./words";

/**
 * A canvas of its own draws the same caption as the editor, in a dedicated worker or on the page.
 */
export function offscreenCaptions(
  template: CaptionTemplate,
  words: readonly CaptionWord[],
  width: number,
  height: number,
  /** Canvas pixels per design pixel: below 1 for a preview shown smaller than the design. */
  pixelRatio = 1,
) {
  const canvas = (
    typeof document === "undefined"
      ? new OffscreenCanvas(1, 1)
      : document.createElement("canvas")
  ) as HTMLCanvasElement;
  let ratio = pixelRatio;
  let light = false;
  const resize = () => {
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
  };
  resize();
  const renderer = new CaptionRenderer(template);
  renderer.setWords(words);
  return {
    render(timeMs: number) {
      const ctx = canvas.getContext("2d");
      if (!ctx) return canvas;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      executeCommands(ctx, renderer.commands(timeMs, width, height), { light });
      const edges = renderer.gapEdges(timeMs, width, height);
      if (edges) fadeAroundGap(ctx, edges, height);
      return canvas;
    },
    /** Draws at another resolution from the next `render`; the layout is in design pixels and stays. */
    setPixelRatio(next: number) {
      ratio = next;
      resize();
    },
    /** Cheaper shadows and blur from the next `render`, for weak devices. */
    setLight(next: boolean) {
      light = next;
    },
    /** Keeps the words out of a strip of the frame (design pixels), with the text fading out next to it; null for none. */
    setGap(gap: PageGap | null) {
      renderer.setGap(gap);
    },
    /** Which caption page `timeMs` falls on, or -1. */
    pageRangeAt(timeMs: number) {
      return renderer.pageRangeAt(timeMs);
    },
    pageIndexAt(timeMs: number) {
      return renderer.pageIndexAt(timeMs);
    },
    wordAt(timeMs: number, x: number, y: number): CaptionWordHit | null {
      return renderer.wordAt(timeMs, width, height, x, y);
    },
    activeWord(timeMs: number): CaptionWordHit | null {
      return renderer.activeWord(timeMs, width, height);
    },
    pageWords(timeMs: number) {
      return renderer.pageWords(timeMs, width, height);
    },
    activePage(timeMs: number): CaptionPageHit | null {
      return renderer.activePage(timeMs, width, height);
    },
    blockBox(timeMs: number) {
      return renderer.blockBox(timeMs, width, height);
    },
    destroy() {
      renderer.destroy();
    },
  };
}
