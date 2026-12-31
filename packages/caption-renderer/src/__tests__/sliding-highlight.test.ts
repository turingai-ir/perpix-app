import { describe, expect, it } from "vite-plus/test";
import { normalizeTemplate } from "../normalize";
import { CaptionRenderer } from "../renderer";
import { isSlidingDecoration } from "../sliding-highlight";
import { REFERENCE_TEMPLATES } from "../references";

const measure = (text: string) => text.length * 40;

describe("sliding active highlight", () => {
  it("matches active-only role-agnostic pills and underlines", () => {
    const pill = REFERENCE_TEMPLATES.style_04!.template.decorations[0]!;
    const underline = REFERENCE_TEMPLATES.style_45!.template.decorations[0]!;
    const rolePill = REFERENCE_TEMPLATES.style_05!.template.decorations[0]!;
    expect(isSlidingDecoration(pill)).toBe(true);
    expect(isSlidingDecoration(underline)).toBe(true);
    expect(isSlidingDecoration(rolePill)).toBe(false);
  });

  it("glides one shared pill smoothly between consecutive words on the same row", () => {
    const template = normalizeTemplate(REFERENCE_TEMPLATES.style_04!.template);
    const renderer = new CaptionRenderer(template, measure);
    renderer.setWords([
      { text: "one", startMs: 0, endMs: 400 },
      { text: "two", startMs: 400, endMs: 800 },
    ]);
    const visiblePillsAt = (ms: number) => {
      const cmds = renderer.commands(ms, 1080, 1920);
      const found: Array<{ x: number; width: number }> = [];
      for (let i = 0; i < cmds.length - 1; i += 1) {
        const push = cmds[i]!;
        const rect = cmds[i + 1]!;
        if (
          push.op === "push" &&
          (push.opacity ?? 1) > 0 &&
          rect.op === "rect" &&
          rect.fill === "#7c3aed"
        ) {
          found.push({ x: push.x ?? 0, width: rect.width });
        }
      }
      return found;
    };

    const onFirst = visiblePillsAt(200);
    const midSlide = visiblePillsAt(440);
    const onSecond = visiblePillsAt(700);
    expect(onFirst).toHaveLength(1);
    expect(midSlide).toHaveLength(1);
    expect(onSecond).toHaveLength(1);
    // Mid-slide sits strictly between the first word and the second word.
    expect(midSlide[0]!.x).toBeGreaterThan(
      Math.min(onFirst[0]!.x, onSecond[0]!.x),
    );
    expect(midSlide[0]!.x).toBeLessThan(
      Math.max(onFirst[0]!.x, onSecond[0]!.x),
    );
  });
});
