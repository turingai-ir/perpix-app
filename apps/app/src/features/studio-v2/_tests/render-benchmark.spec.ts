import { expect, test } from "@playwright/test";

// Measures, it does not judge: the numbers decide whether the static layer (P3-02) is worth building.
const COUNTS = [10, 50, 200];
const SIZES = [
  { width: 1080, height: 1920 },
  { width: 3840, height: 2160 },
];
const FRAMES = 120;

test.skip(
  ({ browserName }) => browserName !== "chromium",
  "one browser is enough to measure",
);

test("painting a frame: p50 and p95 by object count and size", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await page.goto("/");
  for (const layered of [false, true])
    for (const size of SIZES) {
      for (const count of COUNTS) {
        const { p50, p95, max } = await page.evaluate(
          async ({ size: canvas, count: n, frames, layered }) => {
            const { loadPainterResources } =
              await import("/src/features/studio-v2/objects/painters.ts");
            const { paintDocument } =
              await import("/src/features/studio-v2/model/paint-document.ts");
            const { createDocumentPainter } =
              await import("/src/features/studio-v2/renderer/document-painter.ts");
            const { createTextObject } =
              await import("/src/features/studio-v2/objects/text/text-model.ts");
            const { createIconObject } =
              await import("/src/features/studio-v2/objects/icon/icon-model.ts");
            await loadPainterResources();
            const timing = { start: 0, duration: 5 };
            const objects = Array.from({ length: n }, (_, i) => {
              const object =
                i % 2 === 0
                  ? createTextObject("سلام دنیا، این یک متن است", canvas, timing)
                  : createIconObject("Heart", canvas, timing);
              return {
                ...object,
                x: ((i * 97) % 10) * (canvas.width / 10) + 40,
                y: ((i * 31) % 10) * (canvas.height / 10) + 40,
                // A tenth of them move, from the middle of the stack up: the case the layered painter is for.
                animation:
                  layered && i >= n - Math.ceil(n / 10)
                    ? { in: { preset: "fade", duration: 1, ease: "linear" } }
                    : {},
              };
            });
            const document = { fps: 30, duration: 5, objects };
            const target = new OffscreenCanvas(canvas.width, canvas.height);
            const context = target.getContext("2d", { alpha: false })!;
            const layer = createDocumentPainter(document as never, canvas, {
              scale: 1,
            });
            const times: number[] = [];
            for (let f = 0; f < frames; f += 1) {
              const begin = performance.now();
              if (layered) layer.paint(context as never, f / 30);
              else
                paintDocument(
                  context as never,
                  document as never,
                  canvas,
                  f / 30,
                );
              // Reading one pixel makes the GPU finish, so the time is the frame's and not only its recording.
              context.getImageData(0, 0, 1, 1);
              times.push(performance.now() - begin);
            }
            layer.dispose();
            times.sort((a, b) => a - b);
            const at = (q: number) =>
              times[Math.min(times.length - 1, Math.floor(q * times.length))]!;
            return { p50: at(0.5), p95: at(0.95), max: times.at(-1)! };
          },
          { size, count, frames: FRAMES, layered },
        );
        const line = `${layered ? "layered" : "direct "} ${size.width}x${size.height} n=${count}: p50=${p50.toFixed(2)}ms p95=${p95.toFixed(2)}ms`;
        console.log(line);
        test.info().annotations.push({ type: "benchmark", description: line });
        expect(max).toBeLessThan(500);
      }
    }
});
