import { normalizeTemplate, type CaptionWord } from "@perpix/caption-renderer";
import { describe, expect, it } from "vite-plus/test";

import { canRestore, editedWords, restoredWords } from "./caption-edits";
import { shownCaption } from "./highlight/overlay";

const word = (
  text: string,
  startMs: number,
  extra: Partial<CaptionWord> = {},
): CaptionWord => ({ text, startMs, endMs: startMs + 100, ...extra });

const made = [word("پول", 0), word("خانه", 100)];

describe("editing a caption's words", () => {
  it("keeps the words as they were made, through every later edit", () => {
    const first = editedWords({ words: made }, [word("پل", 0), made[1]!]);
    const second = editedWords(first, [word("پل", 0)]);

    expect(second.original).toEqual(made);
    expect(second.words).toEqual([word("پل", 0)]);
  });

  it("can put them back", () => {
    const edited = editedWords({ words: made }, [made[0]!]);

    expect(canRestore(edited)).toBe(true);
    expect(restoredWords(edited)).toEqual({
      words: made,
      original: undefined,
    });
  });

  it("offers nothing to put back before an edit, or when it was typed back", () => {
    expect(canRestore({ words: made })).toBe(false);
    expect(canRestore({ words: structuredClone(made), original: made })).toBe(
      false,
    );
  });

  it("shows a picked emoji without changing the caption's style", () => {
    const template = normalizeTemplate({ emoji: { enabled: false } });

    const shown = shownCaption({
      words: [word("پول", 0, { emoji: "💰" })],
      template,
    });

    expect(shown.template.emoji.enabled).toBe(true);
    expect(template.emoji.enabled).toBe(false);
  });
});
