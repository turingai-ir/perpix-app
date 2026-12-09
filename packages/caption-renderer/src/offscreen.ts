import { Konva, Layer } from "./konva";
import {
  CaptionRenderer,
  type CaptionPageHit,
  type CaptionWordHit,
} from "./renderer";
export type { CaptionPageHit, CaptionWordHit };
import type { CaptionTemplate } from "./template";
import type { CaptionWord } from "./words";

/**
 * A detached Konva layer draws the same caption as the editor, in a dedicated worker or on the page. In a worker
 * Konva's globals are set for it alone; on the page they are left as they are, because the editor's stage uses them.
 */
export function offscreenCaptions(
  template: CaptionTemplate,
  words: readonly CaptionWord[],
  width: number,
  height: number,
  /** Canvas pixels per design pixel: below 1 for a preview shown smaller than the design. */
  pixelRatio = 1,
) {
  const inWorker = typeof document === "undefined";
  if (inWorker) {
    Konva.Util.createCanvasElement = () =>
      Object.assign(new OffscreenCanvas(1, 1), {
        style: {},
      }) as unknown as HTMLCanvasElement;
    Konva.pixelRatio = 1;
    Konva.autoDrawEnabled = false;
  }
  const layer = new Layer({ listening: false });
  layer.batchDraw = () => layer;
  // Whatever the screen's density, the canvas is as sharp as asked, not as dense as the screen.
  layer.getCanvas().setPixelRatio(pixelRatio);
  layer.getCanvas().setSize(width, height);
  const renderer = new CaptionRenderer(layer, template);
  renderer.setWords(words);
  return {
    render(timeMs: number) {
      renderer.render(timeMs, width, height);
      layer.drawScene();
      return layer.getNativeCanvasElement();
    },
    /** Draws at another resolution from the next `render`; the layout is in design pixels and stays. */
    setPixelRatio(next: number) {
      layer.getCanvas().setPixelRatio(next);
    },
    wordAt(timeMs: number, x: number, y: number): CaptionWordHit | null {
      return renderer.wordAt(timeMs, width, height, x, y);
    },
    activeWord(timeMs: number): CaptionWordHit | null {
      return renderer.activeWord(timeMs, width, height);
    },
    activePage(timeMs: number): CaptionPageHit | null {
      return renderer.activePage(timeMs, width, height);
    },
    blockBox(timeMs: number) {
      return renderer.blockBox(timeMs, width, height);
    },
    destroy() {
      renderer.destroy();
      layer.destroy();
    },
  };
}
