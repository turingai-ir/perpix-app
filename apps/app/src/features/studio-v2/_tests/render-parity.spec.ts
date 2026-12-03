import { expect, test } from "@playwright/test";

// The editor draws an icon with a Konva Path from the catalog's path data; the export paints it with
// iconPainter. Both must give the same picture. Text needs no such test: both use the one textPainter.
test("an icon painted for export looks as the editor draws it", async ({
  page,
}) => {
  await page.goto("/");
  const diff = await page.evaluate(async () => {
    const { loadPainterResources } =
      await import("/src/features/studio-v2/objects/painters.ts");
    const { paintDocument } =
      await import("/src/features/studio-v2/model/paint-document.ts");
    const { ICON_VIEWBOX, loadedIconCatalog } =
      await import("/src/features/studio-v2/objects/icon/icon-catalog.ts");
    const { createIconObject } =
      await import("/src/features/studio-v2/objects/icon/icon-model.ts");
    await loadPainterResources();

    const size = { width: 200, height: 200 };
    const icon = {
      ...createIconObject("Heart", size, { start: 0, duration: 5 }),
      width: 120,
      height: 120,
      color: "#3366cc",
    };
    const exported = new OffscreenCanvas(200, 200).getContext("2d")!;
    paintDocument(
      exported as never,
      { fps: 30, duration: 5, objects: [icon] } as never,
      size,
      0,
    );

    // What the editor's Group and Path do: centre the box, then scale the path's view box onto it.
    const editor = new OffscreenCanvas(200, 200).getContext("2d")!;
    editor.fillStyle = "#ffffff";
    editor.fillRect(0, 0, 200, 200);
    editor.translate(icon.x - icon.width / 2, icon.y - icon.height / 2);
    editor.scale(icon.width / ICON_VIEWBOX, icon.height / ICON_VIEWBOX);
    editor.fillStyle = icon.color;
    editor.fill(new Path2D(loadedIconCatalog().path(icon.icon) ?? ""));

    const a = exported.getImageData(0, 0, 200, 200).data;
    const b = editor.getImageData(0, 0, 200, 200).data;
    let total = 0;
    let worst = 0;
    for (let index = 0; index < a.length; index += 1) {
      const delta = Math.abs(a[index]! - b[index]!);
      total += delta;
      worst = Math.max(worst, delta);
    }
    const painted = b.some((value, index) => index % 4 === 0 && value !== 255);
    return { mean: total / a.length, worst, painted };
  });

  expect(diff.painted).toBe(true);
  expect(diff.mean).toBeLessThan(2);
  expect(diff.worst).toBeLessThanOrEqual(64);
});
