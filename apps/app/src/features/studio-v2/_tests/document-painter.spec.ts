import { expect, test } from "@playwright/test";

// The painter reaches the object registry (icon JSON), so it runs in the page.
test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("the layered painter paints what paintDocument paints, pixel for pixel, and builds a layer only when the still objects change", async ({
  page,
}) => {
  const result = await page.evaluate(async () => {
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

    const size = { width: 400, height: 300 };
    const scale = 0.75;
    const still = [
      {
        ...createIconObject("Heart", size, { start: 0, duration: 4 }),
        x: 80,
        y: 80,
        opacity: 0.6,
      },
      {
        ...createTextObject("سلام", size, { start: 0, duration: 2 }),
        x: 200,
        y: 150,
      },
      {
        ...createIconObject("Star", size, { start: 1, duration: 3 }),
        x: 300,
        y: 200,
        rotation: 30,
      },
      {
        ...createIconObject("Sun", size, { start: 0, duration: 4 }),
        x: 120,
        y: 220,
      },
    ];
    const moving = {
      ...createIconObject("Heart", size, { start: 0.5, duration: 3 }),
      x: 250,
      y: 100,
      animation: { in: { preset: "slideUp", duration: 1, ease: "easeOut" } },
    };
    // The moving one sits under the last still one, which is then painted over it every frame.
    const document = {
      fps: 30,
      duration: 4,
      objects: [still[0], still[1], moving, still[2], still[3]],
    };

    const pixels = (
      paint: (context: OffscreenCanvasRenderingContext2D) => void,
    ) => {
      const canvas = new OffscreenCanvas(
        size.width * scale,
        size.height * scale,
      );
      const context = canvas.getContext("2d", { alpha: false })!;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      paint(context);
      return context.getImageData(0, 0, canvas.width, canvas.height).data;
    };
    const same = (a: Uint8ClampedArray, b: Uint8ClampedArray) =>
      a.length === b.length && a.every((value, index) => value === b[index]);

    let layers = 0;
    const painter = createDocumentPainter(document as never, size, {
      scale,
      minStill: 2,
      onLayer: () => (layers += 1),
    });
    const times = [0, 0.3, 0.6, 0.9, 1.2, 1.5, 1.9, 2.4, 3.1, 4];
    const mismatched = times.filter(
      (time) =>
        !same(
          pixels((c) => painter.paint(c, time)),
          pixels((c) => paintDocument(c, document as never, size, time)),
        ),
    );

    // Played through: the still set changes at 1 (the star) and 2 (the text ends), so three layers in all.
    layers = 0;
    const played = createDocumentPainter(document as never, size, {
      scale,
      minStill: 2,
      onLayer: () => (layers += 1),
    });
    for (let frame = 0; frame <= 120; frame += 1)
      pixels((c) => played.paint(c, frame / 30));
    const playedLayers = layers;

    played.dispose();
    layers = 0;
    const afterDispose = same(
      pixels((c) => played.paint(c, 0.6)),
      pixels((c) => paintDocument(c, document as never, size, 0.6)),
    );
    return { mismatched, playedLayers, afterDispose, rebuilt: layers };
  });

  expect(result.mismatched).toEqual([]);
  expect(result.playedLayers).toBe(3);
  expect(result.afterDispose).toBe(true);
  expect(result.rebuilt).toBe(1);
});
