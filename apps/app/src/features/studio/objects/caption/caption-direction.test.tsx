import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vite-plus/test";

import { PageEmojiPicker } from "./page-emoji-picker";
import { WordEditor } from "./word-editor";

vi.mock("@/shared/hooks", () => ({
  useAppTranslate: () => ({ t: (key: string) => key }),
}));

const words = (text: string) =>
  text.split(" ").map((word, index) => ({
    text: word,
    startMs: index * 100,
    endMs: index * 100 + 100,
  }));

describe("a caption's words in the right-to-left interface", () => {
  it("runs a row of English words from the left", () => {
    const html = renderToStaticMarkup(
      <PageEmojiPicker words={words("Hello world")} onPick={() => {}} />,
    );
    expect(html).toContain('dir="ltr"');
  });

  it("runs a row of Persian words from the right", () => {
    const html = renderToStaticMarkup(
      <PageEmojiPicker words={words("سلام دنیا")} onPick={() => {}} />,
    );
    expect(html).toContain('dir="rtl"');
  });

  it("types a word in its own direction", () => {
    const html = renderToStaticMarkup(
      <WordEditor
        word={words("Hello!")[0]!}
        index={0}
        count={1}
        onText={() => {}}
        onEmphasis={() => {}}
        onEmoji={() => {}}
        onNudge={() => {}}
        onRemove={() => {}}
        onMove={() => {}}
      />,
    );
    expect(html).toMatch(/<input[^>]*dir="auto"/);
  });
});
