import { describe, expect, it } from "vite-plus/test";
import {
  captionDirection,
  textDirection,
  visualWordOrder,
} from "../caption-bidi";
import { layoutPage } from "../page-layout";
import { buildScene } from "../page-scene";
import { REFERENCE_TEMPLATES } from "../references";
import { CaptionRenderer } from "../renderer";
import type { CaptionTemplate } from "../template";

const wordsOf = (text: string) =>
  text.split(" ").map((word, index) => ({
    text: word,
    startMs: index * 300,
    endMs: index * 300 + 300,
  }));
const pageOf = (text: string) => {
  const words = wordsOf(text);
  return { words, startMs: 0, endMs: words.length * 300 };
};
const measure = (text: string) => [...text].length * 40;
const base = REFERENCE_TEMPLATES.style_01!.template;
const sceneOf = (
  text: string,
  template: CaptionTemplate = base,
  direction?: "ltr" | "rtl",
) => buildScene(template, pageOf(text), 1080, 1920, measure, null, direction);

/** The words as they stand on screen, left to right, as a browser orders the same line. */
const onScreen = (text: string) => {
  const words = text.split(" ");
  return visualWordOrder(words, textDirection(text))
    .map((index) => words[index])
    .join(" | ");
};

describe("the direction of a text", () => {
  it.each([
    ["سلام hello", "rtl"],
    ["hello سلام", "ltr"],
    ["iPhone رو خریدم", "rtl"],
    ["دانلود Google Drive Beta رو", "rtl"],
    ["Use تخته سفید here", "ltr"],
    ["۱۲۳ … سلام", "rtl"],
    ["123", "ltr"],
    ["", "ltr"],
  ])("%s reads %s", (text, direction) => {
    expect(textDirection(text)).toBe(direction);
    expect(captionDirection(text.split(" "))).toBe(direction);
  });
});

describe("numbers inside a line", () => {
  it.each([
    ["من ۳ ۴ تا", "تا | ۴ | ۳ | من"],
    ["قیمت ۱۰۰ ۲۰۰ شد", "شد | ۲۰۰ | ۱۰۰ | قیمت"],
    ["سلام 15 Pro اومد", "اومد | Pro | 15 | سلام"],
    ["این iPhone 15 Pro خوبه", "خوبه | iPhone | 15 | Pro | این"],
    ["the سلام دنیا end", "the | دنیا | سلام | end"],
  ])("%s", (text, shown) => {
    expect(onScreen(text)).toBe(shown);
  });
});

describe("a page inside a Persian caption", () => {
  it("is right to left when the caption is, whatever word it starts with", () => {
    const scene = sceneOf("iPhone", base, "rtl");
    expect(scene.rtl).toBe(true);
  });

  it("takes its direction from all the caption's words", () => {
    const renderer = new CaptionRenderer(base, measure);
    renderer.setWords(
      wordsOf("امروز یه گوشی نو خریدم و خیلی خوشحالم. iPhone عالیه."),
    );
    const words = renderer.pageWords(2900, 1080, 1920);
    const x = (text: string) =>
      words.find((entry) => entry.word.text === text)!.box.x;
    expect(x("iPhone")).toBeGreaterThan(x("عالیه."));
    renderer.destroy();
  });
});

describe("decorations follow the word's own direction", () => {
  const wiped: CaptionTemplate = {
    ...base,
    decorations: [
      {
        ...REFERENCE_TEMPLATES.style_01!.template.decorations[0]!,
        kind: "wipe",
        select: { roles: [], states: [] },
      } as CaptionTemplate["decorations"][number],
    ],
  };
  const clipOf = (text: string, word: number) => {
    const placed = sceneOf(text, wiped).words[word]!;
    const [push] = placed.decorations[0]!.prepared.draw(true, 0.25, 0);
    return {
      clip: push?.op === "push" ? push.clip! : undefined,
      width: placed.width,
    };
  };

  it("wipes an English word in a Persian page from the left", () => {
    expect(clipOf("این iPhone خوبه", 1).clip!.x).toBe(0);
  });

  it("wipes a Persian word in an English page from the right", () => {
    const { clip, width } = clipOf("Say سلام now", 1);
    expect(clip!.x).toBeCloseTo(width * 0.75);
  });
});

describe("punctuation after an English word in Persian", () => {
  it("goes to the far end of the sentence", () => {
    expect(sceneOf("این خوبه iPhone.").words[2]!.direction).toBe("rtl");
  });

  it("stays put inside an English phrase, and in an English page", () => {
    expect(sceneOf("این Hey, you خوبه").words[1]!.direction).toBe("ltr");
    expect(sceneOf("it is iPhone.").words[2]!.direction).toBe("ltr");
  });

  it("moves the mark's letter when letters are animated", () => {
    const lettered: CaptionTemplate = {
      ...base,
      animators: [
        {
          ...base.animators[0]!,
          select: { ...base.animators[0]!.select, scope: "char" },
        },
      ],
    };
    const word = sceneOf("این خوبه ab.", lettered).words[2]!;
    const [a, b, mark] = word.pieces;
    expect(mark!.restX).toBeLessThan(a!.restX);
    expect(a!.restX).toBeLessThan(b!.restX);
  });
});

describe("a template's left and right", () => {
  it.each(["ltr", "rtl"] as const)(
    "are the screen's left and right in a %s page",
    (direction) => {
      const restX = (align: "left" | "right") =>
        layoutPage({
          template: {
            ...base,
            base: { ...base.base, text: { ...base.base.text, align } },
            layout: { ...base.layout, maxWidth: 0.6, safeZone: "none" },
            box: { ...base.box, enabled: false },
          },
          texts: ["a", "b", "c"],
          widths: [600, 600, 200],
          direction,
          width: 1080,
          height: 1080,
        }).words[2]!.restX;
      expect(restX("left")).toBe(-200);
      expect(restX("right")).toBe(200);
    },
  );
});
