import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vite-plus/test";

import { captionForVideo } from "../caption-model";
import { TextSizeRow } from "./text-size-row";

vi.mock("@/shared/hooks", () => ({
  useAppTranslate: () => ({ t: (key: string) => key }),
}));

const caption = captionForVideo(
  { id: "video", kind: "video", start: 0, duration: 5, offset: 0 },
  [{ text: "قهوه", startMs: 0, endMs: 400 }],
  { width: 1080, height: 1920 },
);

const render = (textScale: number | undefined) =>
  renderToStaticMarkup(
    <TextSizeRow object={{ ...caption, textScale }} onChange={() => {}} />,
  );

/** The slider's native input, whose attributes come in no promised order. */
const range = (html: string) =>
  html.match(/<input[^>]*type="range"[^>]*>/)?.[0];

describe("caption text size row", () => {
  it("is a named slider from a quarter to one and a half", () => {
    const html = render(0.75);

    expect(html).toContain("features.studio.caption.styleControls.textSize");
    expect(range(html)).toContain('min="25"');
    expect(range(html)).toContain('max="150"');
    expect(range(html)).toContain('value="75"');
    expect(html).toContain(
      (0.75).toLocaleString("fa-IR", { style: "percent" }),
    );
  });

  it("shows the style's own size for a caption without one", () => {
    const html = render(undefined);

    expect(range(html)).toContain('value="100"');
    expect(html).toContain((1).toLocaleString("fa-IR", { style: "percent" }));
  });
});
