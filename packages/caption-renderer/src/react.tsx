import { useEffect, useRef } from "react";
import { Layer, Rect } from "./konva";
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
  /** `"2d"` paints directly via Canvas 2D without opening a WebGL context (safe for many preset thumbnails). */
  mode?: "auto" | "2d";
  className?: string;
}

/** The caption at one moment, drawn with the shared renderer and displayed via PixiJS (with 2D fallback). */
export function CaptionPreview({
  template,
  words,
  timeMs,
  width,
  height,
  background = "#1f2937",
  mode = "auto",
  className,
}: CaptionPreviewProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const renderer = useRef<CaptionRenderer | null>(null);
  const layerRef = useRef<Layer | null>(null);
  const presentRef = useRef<() => void>(() => {});
  const timeRef = useRef(timeMs);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const display = document.createElement("canvas");
    display.width = width;
    display.height = height;
    display.style.width = `${width}px`;
    display.style.height = `${height}px`;
    display.style.display = "block";
    host.appendChild(display);

    const layer = new Layer();
    layer.getCanvas().setSize(width, height);
    if (background !== null) {
      layer.add(
        new Rect({ width, height, fill: background, listening: false }),
      );
    }
    const captionRenderer = new CaptionRenderer(layer, template);
    layerRef.current = layer;
    renderer.current = captionRenderer;

    let cancelled = false;
    let disposePixi: (() => void) | null = null;

    const paint2d = () => {
      const ctx = display.getContext("2d");
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(layer.getNativeCanvasElement(), 0, 0, width, height);
    };

    presentRef.current = paint2d;

    if (mode === "2d") {
      return () => {
        cancelled = true;
        presentRef.current = () => {};
        captionRenderer.destroy();
        layer.destroy();
        renderer.current = null;
        layerRef.current = null;
        display.remove();
      };
    }

    void import("pixi.js")
      .then(async ({ Application, ImageSource, Sprite, Texture }) => {
        if (cancelled) return;
        const app = new Application();
        await app.init({
          canvas: display,
          width,
          height,
          preference: "webgl",
          autoStart: false,
          antialias: true,
          resolution: 1,
          backgroundAlpha: 0,
        });
        if (cancelled) {
          app.destroy(false, { children: true });
          return;
        }
        const source = new ImageSource({
          resource: layer.getNativeCanvasElement(),
        });
        const sprite = new Sprite(new Texture({ source }));
        sprite.width = width;
        sprite.height = height;
        app.stage.addChild(sprite);
        presentRef.current = () => {
          source.update();
          app.renderer.render(app.stage);
        };
        presentRef.current();
        disposePixi = () => {
          sprite.destroy({ texture: true, textureSource: true });
          app.destroy(false, { children: true });
        };
      })
      .catch(() => {
        // Fallback to Canvas 2D when WebGL or pixi.js is unavailable.
        if (!cancelled) presentRef.current();
      });

    return () => {
      cancelled = true;
      presentRef.current = () => {};
      disposePixi?.();
      captionRenderer.destroy();
      layer.destroy();
      renderer.current = null;
      layerRef.current = null;
      display.remove();
    };
    // The surface is rebuilt only when its size or backdrop changes.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [width, height, background]);

  const drawAt = (ms: number) => {
    renderer.current?.render(ms, width, height);
    layerRef.current?.drawScene();
    presentRef.current();
  };

  const families = captionFamilies(template).join("|");
  useEffect(() => {
    let cancelled = false;
    void ensureCaptionFont(template).then(() => {
      if (cancelled) return;
      renderer.current?.invalidate();
      drawAt(timeRef.current);
    });
    return () => {
      cancelled = true;
    };
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [families, template.base.font.weight, template.base.font.italic]);

  useEffect(() => {
    renderer.current?.setTemplate(template);
    renderer.current?.setWords(words);
    drawAt(timeRef.current);
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [template, words, width, height, background]);

  useEffect(() => {
    timeRef.current = timeMs;
    drawAt(timeMs);
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [timeMs, width, height]);

  return <div ref={hostRef} className={className} style={{ width, height }} />;
}
