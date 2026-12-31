import { describe, expect, it } from "vite-plus/test";
import { buildScene } from "../page-scene";
import { REFERENCE_TEMPLATES } from "../references";

const template = REFERENCE_TEMPLATES.style_01!.template;
/** Every letter and emoji is 40 pixels wide. */
const measure = (text: string) => [...text].length * 40;

const sceneOf = (first: string, second: string, emoji?: string) =>
  buildScene(
    template,
    {
      startMs: 0,
      endMs: 2000,
      words: [
        { text: first, startMs: 0, endMs: 1000, emoji },
        { text: second, startMs: 1000, endMs: 2000 },
      ],
    },
    1080,
    1920,
    measure,
  );

/** The left and right ends of a word, and of the emoji it carries. */
const spans = (scene: ReturnType<typeof sceneOf>, index: number) => {
  const word = scene.words[index]!;
  const centre = scene.layout.words[index]!.restX;
  const middle = centre + (word.emoji?.restX ?? 0);
  const half = (word.emoji?.width ?? 0) / 2;
  return {
    word: [centre - word.width / 2, centre + word.width / 2] as const,
    emoji: [middle - half, middle + half] as const,
  };
};

describe("a word's emoji", () => {
  it("stands after its word, on the left of a Persian one", () => {
    const scene = sceneOf("پول", "زیاد", "💰");
    const first = spans(scene, 0);
    const second = spans(scene, 1);
    expect(first.emoji[1]).toBeCloseTo(first.word[0] - scene.layout.space);
    expect(second.word[1]).toBeCloseTo(first.emoji[0] - scene.layout.space);
  });

  it("stands on the right of a Latin one", () => {
    const scene = sceneOf("big", "money", "💰");
    const first = spans(scene, 0);
    expect(first.emoji[0]).toBeCloseTo(first.word[1] + scene.layout.space);
    expect(spans(scene, 1).word[0]).toBeCloseTo(
      first.emoji[1] + scene.layout.space,
    );
  });

  it("takes its room in the row, so the row stays in the middle", () => {
    const plain = sceneOf("big", "money");
    const scene = sceneOf("big", "money", "💰");
    expect(scene.layout.blockWidth).toBeCloseTo(
      plain.layout.blockWidth +
        scene.words[0]!.emoji!.width +
        scene.layout.space,
    );
    const ends = [spans(scene, 0).word[0], spans(scene, 1).word[1]];
    expect(ends[0]).toBeCloseTo(-ends[1]!);
  });
});
