import { captionDirection } from "./caption-bidi";
import type { Command } from "./display-list";
import { evaluateFrame, type FrameWordInput } from "./frame-state";
import { buildScene, type PageScene } from "./page-scene";
import type { PageGap } from "./page-layout";
import { sceneCommands, type WordPosition } from "./scene-commands";
import {
  canvasTextMeasure,
  clearMeasureCache,
  type MeasureText,
} from "./text-measure";
import type { CaptionTemplate } from "./template";
import {
  buildPages,
  pageAt,
  type CaptionPage,
  type CaptionWord,
} from "./words";

export interface CaptionWordHit {
  index: number;
  word: CaptionWord;
  fontSize: number;
  box: { x: number; y: number; width: number; height: number };
}

export interface CaptionPageHit {
  startIndex: number;
  count: number;
  text: string;
  fontSize: number;
  box: { x: number; y: number; width: number; height: number };
}

/** How far a gap may drift, in pixels, before the page it was laid out for is laid out again. */
export const GAP_HOLD = 8;

/** Whether the page laid out for `built` needs laying out again for `wanted`. */
export const gapMoved = (built: PageGap | null, wanted: PageGap | null) => {
  if (!built || !wanted) return built !== wanted;
  return (
    Math.abs(built.x - wanted.x) >= GAP_HOLD ||
    Math.abs(built.width - wanted.width) >= GAP_HOLD
  );
};

type AtResult = ReturnType<typeof sceneCommands> & { built: Built };

const frameWords = new WeakMap<PageScene, FrameWordInput[]>();

/** What the animators need to know of each word; it only changes with the layout, so it is made once per page. */
const frameWordsOf = (scene: PageScene): FrameWordInput[] => {
  let words = frameWords.get(scene);
  if (!words) {
    words = scene.words.map((word) => ({
      word: word.word,
      role: word.role,
      roleStyle: word.roleStyle,
      index: word.index,
      gradient: word.gradient,
      chars: word.split ? word.pieces.length : 0,
      decorations: word.decorations.map(({ decoration }) => decoration),
    }));
    frameWords.set(scene, words);
  }
  return words;
};

interface Built {
  key: string;
  /** The gap it was laid out around: a page keeps it until the subject has moved a good way from it. */
  gap: PageGap | null;
  page: CaptionPage;
  scene: PageScene;
}

/**
 * Works out a caption for any moment of the file, as drawing commands. It is a
 * function of the time it is given and nothing else, so scrubbing, playing and
 * exporting frame by frame all show the same picture.
 */
export class CaptionRenderer {
  private pages: CaptionPage[] = [];
  private template: CaptionTemplate;
  private templateKey: string;
  private templateEpoch = 0;
  private lastAt: { key: string; built: Built; value: unknown } | null = null;
  private built: Built | null = null;
  private words: readonly CaptionWord[] = [];
  private gap: PageGap | null = null;

  /** Which way the whole caption reads, so no page of it turns round on its own. */
  private direction: "ltr" | "rtl" = "ltr";

  constructor(
    template: CaptionTemplate,
    private readonly measure: MeasureText = canvasTextMeasure,
  ) {
    this.template = template;
    this.templateKey = JSON.stringify(template);
  }

  setTemplate(template: CaptionTemplate) {
    if (template === this.template) return;
    const key = JSON.stringify(template);
    if (key === this.templateKey) return;
    this.template = template;
    this.templateKey = key;
    this.templateEpoch++;
    this.lastAt = null;
    this.paginate();
    this.built = null;
  }

  setWords(words: readonly CaptionWord[]) {
    if (words === this.words) return;
    this.words = words;
    this.direction = captionDirection(words.map((word) => word.text));
    this.paginate();
    this.built = null;
  }

  /**
   * The strip of the frame (pixels) the words keep out of, or null for none; the first words of a page go on one
   * side of it and the rest on the other. A page keeps the gap it was laid out with until the new one is `GAP_HOLD`
   * pixels away in its place or its width (or there was none and now is, or the other way round), so words do not
   * shift for every pixel the subject moves.
   */
  setGap(gap: PageGap | null) {
    this.gap = gap;
  }

  /** When the page at `timeMs` starts and ends, in milliseconds; null when none. Lays nothing out. */
  pageRangeAt(timeMs: number): { startMs: number; endMs: number } | null {
    const hit = pageAt(this.pages, timeMs);
    return hit ? { startMs: hit.page.startMs, endMs: hit.page.endMs } : null;
  }

  /** Which page `timeMs` falls on, or -1; cheap, it lays nothing out. */
  pageIndexAt(timeMs: number): number {
    return pageAt(this.pages, timeMs)?.index ?? -1;
  }

  /** The gap the page shown at `timeMs` is laid out around, and how far the text fades next to it; null when it has none. */
  gapEdges(
    timeMs: number,
    width: number,
    height: number,
  ): { left: number; right: number; fade: number } | null {
    const built = this.builtAt(timeMs, width, height)?.built;
    const gap = built?.scene.layout.gap;
    if (!built || !gap) return null;
    return {
      left: gap.x - gap.width / 2,
      right: gap.x + gap.width / 2,
      fade: built.scene.layout.gapFade,
    };
  }

  /** The commands that draw the caption of `timeMs` on a frame `width` by `height` pixels; none when nothing is said. */
  commands(timeMs: number, width: number, height: number): Command[] {
    return this.at(timeMs, width, height)?.commands ?? [];
  }

  /** Returns the tight laid-out box of the active caption page in canvas pixels, or `null` if none is visible. */
  blockBox(
    timeMs: number,
    width: number,
    height: number,
  ): { x: number; y: number; width: number; height: number } | null {
    const built = this.builtAt(timeMs, width, height)?.built;
    if (!built) return null;
    const { layout } = built.scene;
    if (layout.boxWidth <= 0 || layout.boxHeight <= 0) return null;
    return {
      x: layout.centerX - layout.boxWidth / 2,
      y: layout.centerY - layout.boxHeight / 2,
      width: layout.boxWidth,
      height: layout.boxHeight,
    };
  }

  /** Returns the currently active word (or first word of the active page) at `timeMs`, or `null` if none. */
  activeWord(
    timeMs: number,
    width: number,
    height: number,
  ): CaptionWordHit | null {
    const hit = this.at(timeMs, width, height);
    if (!hit || hit.built.scene.words.length === 0) return null;
    const { scene } = hit.built;
    const found = scene.words.findIndex(
      (w) => timeMs >= w.word.startMs && timeMs <= w.word.endMs,
    );
    return this.hitOf(scene, hit.positions, found >= 0 ? found : 0);
  }

  /** Every word of the page shown at `timeMs`, laid out, and whether it is drawn as a key word; none when nothing is said. */
  pageWords(
    timeMs: number,
    width: number,
    height: number,
  ): (CaptionWordHit & { key: boolean })[] {
    const hit = this.at(timeMs, width, height);
    if (!hit) return [];
    const { scene } = hit.built;
    const words: (CaptionWordHit & { key: boolean })[] = [];
    for (let i = 0; i < scene.words.length; i++) {
      const found = this.hitOf(scene, hit.positions, i);
      const placed = scene.words[i];
      if (!found || !placed) continue;
      words.push({
        ...found,
        key: placed.word.emphasis === true || placed.role === "key",
      });
    }
    return words;
  }

  /** Returns the currently active caption page at `timeMs`, or `null` if none. */
  activePage(
    timeMs: number,
    width: number,
    height: number,
  ): CaptionPageHit | null {
    const hit = pageAt(this.pages, timeMs);
    if (!hit || hit.page.words.length === 0) return null;
    const built = this.builtAt(timeMs, width, height)?.built;
    if (!built) return null;
    const startIndex = this.words.indexOf(hit.page.words[0]!);
    if (startIndex < 0) return null;
    const { layout } = built.scene;
    return {
      startIndex,
      count: hit.page.words.length,
      text: hit.page.words.map((w) => w.text).join(" "),
      fontSize: layout.fontSize,
      box: {
        x: layout.centerX - layout.boxWidth / 2,
        y: layout.centerY - layout.boxHeight / 2,
        width: Math.max(layout.boxWidth, 1),
        height: Math.max(layout.boxHeight, 1),
      },
    };
  }

  /** Returns the laid-out word under `(x, y)` in canvas pixels at `timeMs`, or `null` if none hits. */
  wordAt(
    timeMs: number,
    width: number,
    height: number,
    x: number,
    y: number,
  ): CaptionWordHit | null {
    const hit = this.at(timeMs, width, height);
    if (!hit) return null;
    const { scene } = hit.built;
    const pad = Math.max(8, scene.layout.fontSize * 0.18);
    for (let i = 0; i < scene.words.length; i++) {
      const found = this.hitOf(scene, hit.positions, i);
      if (!found) continue;
      const { box } = found;
      if (
        x >= box.x - pad &&
        x <= box.x + box.width + pad &&
        y >= box.y - pad &&
        y <= box.y + box.height + pad
      ) {
        return found;
      }
    }
    return null;
  }

  /** Forgets the laid-out words, for when something they depend on (a font) changed. */
  invalidate() {
    clearMeasureCache();
    this.lastAt = null;
    this.built = null;
  }

  destroy() {
    this.lastAt = null;
    this.built = null;
  }

  private hitOf(
    scene: PageScene,
    positions: WordPosition[],
    wordIndex: number,
  ): CaptionWordHit | null {
    const placed = scene.words[wordIndex];
    const at = positions[wordIndex];
    if (!placed || !at) return null;
    const index = this.words.indexOf(placed.word);
    if (index < 0) return null;
    const w = Math.max(placed.width, 1);
    const h = Math.max(placed.height, 1);
    return {
      index,
      word: placed.word,
      fontSize: scene.layout.fontSize,
      box: { x: at.x - w / 2, y: at.y - h / 2, width: w, height: h },
    };
  }

  private paginate() {
    const { pauseMs, paging } = this.template.layout;
    this.pages = buildPages(this.words, pauseMs, paging);
  }

  /** The page of `timeMs` laid out for the frame, built again only when the page or the frame changes. */
  private builtAt(timeMs: number, width: number, height: number) {
    const hit = pageAt(this.pages, timeMs);
    if (!hit) return null;
    const key = `${hit.index}|${width}x${height}|${this.templateEpoch}`;
    if (
      !this.built ||
      this.built.key !== key ||
      gapMoved(this.built.gap, this.gap)
    ) {
      const prefer =
        this.built?.page === hit.page
          ? this.built.scene.layout.gap?.prefer
          : undefined;
      const gap = this.gap && prefer ? { ...this.gap, prefer } : this.gap;
      this.built = {
        key,
        gap: this.gap,
        page: hit.page,
        scene: buildScene(
          this.template,
          hit.page,
          width,
          height,
          this.measure,
          gap,
          this.direction,
        ),
      };
    }
    return { built: this.built, page: hit.page };
  }

  private at(timeMs: number, width: number, height: number) {
    const found = this.builtAt(timeMs, width, height);
    if (!found) return null;
    const { built, page } = found;
    const key = `${timeMs}|${width}x${height}`;
    const last = this.lastAt;
    if (last && last.built === built && last.key === key) {
      return last.value as AtResult;
    }
    const { scene } = built;
    const frame = evaluateFrame({
      template: this.template,
      page,
      timeMs,
      scale: scene.layout.scale,
      lineCount: scene.layout.rows.length,
      words: frameWordsOf(scene),
    });
    const { commands, positions } = sceneCommands(scene, frame, timeMs);
    const value: AtResult = { built, commands, positions };
    this.lastAt = { key, built, value };
    return value;
  }
}
