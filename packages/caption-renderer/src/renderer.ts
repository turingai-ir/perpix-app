import type { Command } from "./display-list";
import { evaluateFrame } from "./frame-state";
import { buildScene, type PageScene } from "./page-scene";
import { sceneCommands, type WordPosition } from "./scene-commands";
import { canvasTextMeasure, type MeasureText } from "./text-measure";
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

interface Built {
  key: string;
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
  private built: Built | null = null;
  private words: readonly CaptionWord[] = [];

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
    this.paginate();
    this.built = null;
  }

  setWords(words: readonly CaptionWord[]) {
    if (words === this.words) return;
    this.words = words;
    this.paginate();
    this.built = null;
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
    this.built = null;
  }

  destroy() {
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
    const { wordsPerPage, pauseMs } = this.template.layout;
    this.pages = buildPages(this.words, wordsPerPage, pauseMs);
  }

  /** The page of `timeMs` laid out for the frame, built again only when the page or the frame changes. */
  private builtAt(timeMs: number, width: number, height: number) {
    const hit = pageAt(this.pages, timeMs);
    if (!hit) return null;
    const key = `${hit.index}|${width}x${height}|${this.templateKey}`;
    if (!this.built || this.built.key !== key) {
      this.built = {
        key,
        page: hit.page,
        scene: buildScene(this.template, hit.page, width, height, this.measure),
      };
    }
    return { built: this.built, page: hit.page };
  }

  private at(timeMs: number, width: number, height: number) {
    const found = this.builtAt(timeMs, width, height);
    if (!found) return null;
    const { built, page } = found;
    const { scene } = built;
    const frame = evaluateFrame({
      template: this.template,
      page,
      timeMs,
      scale: scene.layout.scale,
      lineCount: scene.layout.rows.length,
      words: scene.words.map((word) => ({
        word: word.word,
        role: word.role,
        roleStyle: word.roleStyle,
        index: word.index,
        gradient: word.gradient,
        chars: word.split ? word.pieces.length : 0,
        decorations: word.decorations.map(({ decoration }) => decoration),
      })),
    });
    const { commands, positions } = sceneCommands(scene, frame, timeMs);
    return { built, commands, positions };
  }
}
