import { useEffect, useRef } from "react";
import { Layer, Rect, Stage } from "./konva";
import { captionFamilies, ensureCaptionFont } from "./fonts";
import { CaptionRenderer } from "./renderer";
import type { CaptionTemplate } from "./template";
import type { CaptionWord } from "./words";

interface CaptionPreviewProps {
  template: CaptionTemplate;
  words: readonly CaptionWord[];
  timeMs: number;
  /** Pixel size of the frame; the look scales with its height. */
  width: number;
  height: number;
  /** Painted behind the caption so a light or dark look can be judged; `null` leaves it transparent, to lay over a video. */
  background?: string | null;
  className?: string;
}

/** The caption at one moment, drawn with the same renderer the export uses. */
export function CaptionPreview({
  template,
  words,
  timeMs,
  width,
  height,
  background = "#1f2937",
  className,
}: CaptionPreviewProps) {
  const host = useRef<HTMLDivElement>(null);
  const renderer = useRef<CaptionRenderer | null>(null);
  const stage = useRef<Stage | null>(null);
  const timeRef = useRef(timeMs);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const created = new Stage({ container: element, width, height });
    const layer = new Layer();
    created.add(layer);
    if (background !== null) {
      layer.add(
        new Rect({ width, height, fill: background, listening: false }),
      );
    }
    stage.current = created;
    renderer.current = new CaptionRenderer(layer, template);
    return () => {
      renderer.current?.destroy();
      created.destroy();
      renderer.current = null;
      stage.current = null;
    };
    // The stage is rebuilt only when its size or backdrop changes.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height, background]);

  const families = captionFamilies(template).join("|");
  useEffect(() => {
    let cancelled = false;
    void ensureCaptionFont(template).then(() => {
      if (cancelled) return;
      // A font that arrives late changes every measurement.
      renderer.current?.invalidate();
      renderer.current?.render(timeRef.current, width, height);
    });
    return () => {
      cancelled = true;
    };
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [families, template.base.font.weight, template.base.font.italic]);

  // Each input has its own effect, so a new moment only redraws and never
  // rebuilds the laid-out words, which is the costly part.
  useEffect(() => {
    renderer.current?.setTemplate(template);
    renderer.current?.setWords(words);
    renderer.current?.render(timeRef.current, width, height);
  }, [template, words, width, height, background]);

  useEffect(() => {
    timeRef.current = timeMs;
    renderer.current?.render(timeMs, width, height);
  }, [timeMs, width, height]);

  return <div ref={host} className={className} style={{ width, height }} />;
}
