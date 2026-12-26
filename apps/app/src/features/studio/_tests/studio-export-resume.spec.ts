import { expect, test, type Page } from "@playwright/test";

import { mockStudio } from "./support/mock-studio";

const DESIGN = "9b1c2d3e-4f50-4a61-8b72-93a4b5c6d7e8";

/** The names of the finished pieces of an export that is kept on the device. */
const keptPieces = (page: Page) =>
  page.evaluate(async () => {
    const root = await navigator.storage.getDirectory();
    const names: string[] = [];
    try {
      const folder = await root.getDirectoryHandle("export-tmp");
      for await (const [job, handle] of folder.entries()) {
        if (handle.kind !== "directory" || !job.startsWith("job-")) continue;
        for await (const [name] of (
          handle as FileSystemDirectoryHandle
        ).entries()) {
          names.push(name);
        }
      }
    } catch {
      // No folder: nothing is kept.
    }
    return names;
  });

const openEditor = async (page: Page) => {
  await page.addInitScript(() =>
    localStorage.setItem("studio-v2:export-quality", "low"),
  );
  await mockStudio(page, [
    {
      uuid: DESIGN,
      title: "طولانی",
      width: 1080,
      height: 1350,
      document: { fps: 30, duration: 30, objects: [] },
    },
  ]);
  await page.goto(`/studio/${DESIGN}`);
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
};

/** How long the video says it runs, in seconds, from its `mvhd` box. */
const durationOf = (bytes: Buffer) => {
  const at = bytes.indexOf("mvhd");
  const version = bytes[at + 4];
  const scale = bytes.readUInt32BE(at + (version === 1 ? 24 : 16));
  const length =
    version === 1
      ? Number(bytes.readBigUInt64BE(at + 28))
      : bytes.readUInt32BE(at + 20);
  return length / scale;
};

test("an export cut short by closing the page goes on from its last finished piece", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await openEditor(page);
  await page.getByRole("button", { name: "خروجی", exact: true }).click();
  await page.getByRole("button", { name: "ساخت خروجی" }).click();

  // A piece is finished and kept...
  await expect
    .poll(() => keptPieces(page), { timeout: 60_000 })
    .toContain("v-0");

  // ...and the page is ended before the video is.
  await page.reload();
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  expect(await keptPieces(page)).toContain("v-0");

  const ready = page.getByTestId("export-preview");
  await page.getByRole("button", { name: "خروجی", exact: true }).click();
  await page.getByRole("button", { name: "ساخت خروجی" }).click();
  // It does not begin again from nothing: the first progress it shows is how far it already was.
  const percentNow = async () => {
    const text =
      (await page
        .getByLabel(/در حال ساخت خروجی، /)
        .first()
        .textContent()) ?? "";
    const digits = text.replace(/[۰-۹]/g, (digit) =>
      String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)),
    );
    return Number(digits.replace(/\D/g, "")) || 0;
  };
  let first = 0;
  while (first === 0) {
    first = await percentNow();
    if (first === 0) await page.waitForTimeout(50);
  }
  expect(first).toBeGreaterThan(25);

  await expect(ready).toBeVisible({ timeout: 90_000 });
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /ذخیره در گوشی|دانلود ویدیو/ }).click(),
  ]);
  const file = download;
  const chunks: Buffer[] = [];
  for await (const chunk of await file.createReadStream()) {
    chunks.push(chunk as Buffer);
  }
  const bytes = Buffer.concat(chunks);
  expect(bytes.subarray(4, 8).toString("latin1")).toBe("ftyp");
  expect(durationOf(bytes)).toBeGreaterThan(29);
  expect(durationOf(bytes)).toBeLessThan(31);

  // Done: nothing is kept.
  await expect.poll(() => keptPieces(page)).toEqual([]);
});
