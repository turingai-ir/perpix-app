import { readFileSync } from "node:fs";

import { expect, test, type Page } from "@playwright/test";

import { mockStudio } from "./support/mock-studio";

const DESIGN_ID = "6f1c2a8e-4b7d-4e2a-9c3f-1a2b3c4d5e6f";

interface Saved {
  kind: string;
  role?: string;
  variant?: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

const objectsOf = (document: unknown): Saved[] =>
  (document as { objects?: Saved[] } | undefined)?.objects ?? [];

/** A blue square with an orange foot, as a PNG made in the page. */
const logoPng = async (page: Page) => {
  const url = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 300;
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#1e3cc8";
    context.fillRect(0, 0, 300, 300);
    context.fillStyle = "#f08c00";
    context.fillRect(0, 220, 300, 80);
    return canvas.toDataURL("image/png");
  });
  return Buffer.from(url.split(",")[1]!, "base64");
};

const addTool = async (page: Page, name: string) => {
  await page
    .getByRole("toolbar", { name: "ابزارهای ویدیو" })
    .getByRole("button", { name: "افزودن", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name, exact: true })
    .click();
  return page.getByRole("dialog");
};

const hasKit = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<boolean>((resolve) => {
        const request = indexedDB.open("perpix-studio");
        request.onupgradeneeded = () => request.result.createObjectStore("kv");
        request.onsuccess = () => {
          const db = request.result;
          const get = db.transaction("kv").objectStore("kv").get("meta/brand");
          get.onsuccess = () => {
            db.close();
            resolve(get.result !== undefined);
          };
        };
      }),
  );

test.setTimeout(120_000);

test("a shop and a price are set up, applied once however often, exported and wiped on sign-out", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.route("**/api/v1/file-manager/**", (route) =>
    route.fulfill({ json: { files: [], has_next: false } }),
  );
  await page.addInitScript(() =>
    localStorage.setItem("studio-v2:export-quality", "low"),
  );
  const { saved } = await mockStudio(page, [
    { uuid: DESIGN_ID, title: "مغازه", width: 1080, height: 1920 },
  ]);
  await page.goto(`/studio/${DESIGN_ID}`);
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();

  const openReady = () => addTool(page, "آماده‌ی فروش");
  const roles = () =>
    objectsOf(saved.at(-1)?.document).map((object) => object.role);

  let panel = await openReady();
  const apply = () =>
    panel.getByRole("button", { name: "بذار روی ویدیو" }).click();
  await apply();
  await expect(panel.getByText("آیدی پیج رو بنویس.")).toBeVisible();
  await panel.getByRole("button", { name: "ظاهر: لوگو، رنگ و فونت" }).click();
  await panel.getByTestId("brand-logo-input").setInputFiles({
    name: "logo.png",
    mimeType: "image/png",
    buffer: await logoPng(page),
  });
  await expect(panel.getByRole("img", { name: "لوگوی برند" })).toBeVisible();
  await panel.getByRole("textbox", { name: "آیدی پیج" }).fill("@myshop");
  await panel.getByRole("textbox", { name: "قیمت (تومان)" }).fill("۲۰۰۰۰۰");
  await expect(
    panel.getByRole("img", { name: "پیش‌نمایش روی ویدیوی خودت" }),
  ).toBeVisible();
  await apply();
  await expect.poll(roles).toEqual(["logo", "order", "price"]);
  const first = objectsOf(saved.at(-1)?.document);

  // The shop is asked once: the next time only the price is there to change.
  panel = await openReady();
  await expect(
    panel.getByRole("textbox", { name: "قیمت (تومان)" }),
  ).toHaveValue("۲۰۰٬۰۰۰");
  await expect(panel.getByRole("textbox", { name: "آیدی پیج" })).toHaveCount(0);
  await apply();
  await expect(page.getByText("ویدیو به‌روز شد.")).toBeVisible();
  await page.waitForTimeout(1_500);
  expect(objectsOf(saved.at(-1)?.document)).toEqual(first);

  panel = await addTool(page, "کارت قیمت");
  await panel.getByRole("button", { name: "تخفیف", exact: true }).click();
  await panel.getByRole("textbox", { name: "قیمت (تومان)" }).fill("۱۵۰٬۰۰۰");
  await panel
    .getByRole("textbox", { name: "قیمت قبلی (تومان)" })
    .fill("١٢٠٠٠٠");
  await panel.getByRole("button", { name: "اضافه کن" }).click();
  await expect(
    panel.getByText("قیمت قبلی باید بیشتر از قیمت جدید باشه."),
  ).toBeVisible();
  await panel.getByRole("textbox", { name: "قیمت (تومان)" }).fill("120000");
  await panel
    .getByRole("textbox", { name: "قیمت قبلی (تومان)" })
    .fill("۱۵۰۰۰۰");
  await panel.getByRole("button", { name: "اضافه کن" }).click();
  await expect.poll(() => objectsOf(saved.at(-1)?.document).length).toBe(4);
  const objects = objectsOf(saved.at(-1)?.document);
  const logo = objects.find((o) => o.role === "logo")!;
  const strip = objects.find((o) => o.role === "order")!;
  const card = objects.find((o) => o.variant === "discount")!;

  await page.getByRole("button", { name: "خروجی", exact: true }).click();
  await page.getByRole("button", { name: "ساخت خروجی" }).click();
  await expect(
    page.getByRole("dialog", { name: "ویدیوت آماده‌ست" }),
  ).toBeVisible({ timeout: 90_000 });
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /ذخیره در گوشی|دانلود ویدیو/ }).click(),
  ]);
  const points = [
    // The logo's blue, the order strip's plate beside its letters, the hand-made card's beside its price.
    [logo.x, logo.y - logo.height * 0.2],
    [strip.x - strip.width * 0.42, strip.y],
    [card.x - card.width * 0.38, card.y],
  ];
  const colors = await page.evaluate(
    async ({ data, points }) => {
      const video = document.createElement("video");
      video.muted = true;
      video.src = URL.createObjectURL(new Blob([new Uint8Array(data)]));
      await new Promise((done) => (video.onloadeddata = done));
      video.currentTime = 1.5;
      await new Promise((done) => (video.onseeked = done));
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext("2d")!;
      context.drawImage(video, 0, 0);
      const scale = video.videoWidth / 1080;
      return points.map(([x, y]) => [
        ...context.getImageData(x! * scale, y! * scale, 1, 1).data,
      ]);
    },
    { data: [...readFileSync(await download.path())], points },
  );
  // All three are the logo's blue.
  for (const [r, g, b] of colors) {
    expect(r).toBeLessThan(90);
    expect(g).toBeLessThan(110);
    expect(b).toBeGreaterThan(150);
  }

  expect(await hasKit(page)).toBe(true);
  await page.evaluate(async () => {
    const path = "/src/features/studio/session.ts";
    const { purgeStudioData } = await import(/* @vite-ignore */ path);
    await purgeStudioData();
  });
  expect(await hasKit(page)).toBe(false);
});
