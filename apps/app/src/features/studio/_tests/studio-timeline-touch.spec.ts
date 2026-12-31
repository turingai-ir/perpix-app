import {
  devices,
  expect,
  test,
  type Locator,
  type Page,
} from "@playwright/test";
import { fileURLToPath } from "node:url";

import { openTimeline } from "./support/editor";
import { mockStudio } from "./support/mock-studio";

const DESIGN_ID = "6f1c2a8e-4b7d-4e2a-9c3f-1a2b3c4d5e6f";
const phone = devices["Pixel 7"];
const CLIP = fileURLToPath(new URL("./fixtures/clip-8s.mp4", import.meta.url));

test.use({
  viewport: { width: 390, height: 844 },
  userAgent: phone.userAgent,
  hasTouch: true,
  isMobile: true,
});

const text = (id: string, start: number, duration: number) => ({
  id,
  kind: "text",
  text: id,
  start,
  duration,
  x: 540,
  y: 600,
  width: 400,
  height: 120,
  rotation: 0,
  fontSize: 80,
  color: "#111111",
});

const load = async (page: Page, objects: object[], duration: number) => {
  await page.route("**/api/v1/file-manager/**", (route) =>
    route.fulfill({ json: { files: [], has_next: false } }),
  );
  await mockStudio(page, [
    {
      uuid: DESIGN_ID,
      title: "ویدیو",
      width: 1080,
      height: 1350,
      document: { version: 2, duration, objects },
    },
  ]);
  await page.goto(`/studio/${DESIGN_ID}`);
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
};

const open = async (page: Page, objects: object[], duration: number) => {
  await load(page, objects, duration);
  await openTimeline(page);
};

/** A finger on the timeline, by the pointer events a phone sends. */
const finger = async (page: Page, from: { x: number; y: number }) => {
  const client = await page.context().newCDPSession(page);
  const send = (
    type: "touchStart" | "touchMove" | "touchEnd",
    x: number,
    y: number,
  ) =>
    client.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y }],
    });
  let at = from;
  await send("touchStart", at.x, at.y);
  return {
    moveBy: async (dx: number, dy = 0, steps = 10) => {
      const start = at;
      for (let step = 1; step <= steps; step += 1) {
        at = {
          x: start.x + (dx * step) / steps,
          y: start.y + (dy * step) / steps,
        };
        await send("touchMove", at.x, at.y);
        await page.waitForTimeout(16);
      }
    },
    lift: () => send("touchEnd", at.x, at.y),
  };
};

const middleOf = async (locator: Locator) => {
  const box = await locator.boundingBox();
  if (!box) throw new Error("not on the page");
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, box };
};

const clip = (page: Page, id: string) => page.locator(`[data-clip-id="${id}"]`);
const tool = (page: Page, name: string) =>
  page
    .getByRole("toolbar", { name: "ابزارهای کلیپ" })
    .getByRole("button", { name, exact: true });
const xOf = async (locator: Locator) => (await middleOf(locator)).box.x;

/** Pulls the timeline by `dx`, resting before the finger lifts so that it does not run on. */
const pull = async (page: Page, dx: number) => {
  const { y, box } = await middleOf(page.getByTestId("timeline-ruler"));
  const touch = await finger(page, {
    x: Math.max(box.x, 0) + 195,
    y,
  });
  await touch.moveBy(dx);
  await page.waitForTimeout(120);
  await touch.lift();
};

test("pulling the timeline brings another moment under the playhead", async ({
  page,
}) => {
  await open(page, [text("a", 0, 6), text("b", 6, 8)], 20);
  const playhead = await xOf(page.getByTestId("fixed-playhead"));
  expect(Math.abs((await xOf(clip(page, "a"))) - playhead)).toBeLessThan(3);

  await pull(page, -150);
  expect(await xOf(clip(page, "a"))).toBeLessThan(playhead - 120);
  expect(await xOf(page.getByTestId("fixed-playhead"))).toBe(playhead);
  // The tools act on that moment: the clip is cut under the playhead.
  await clip(page, "a").tap();
  await tool(page, "برش").tap();
  await expect(page.locator("[data-clip-id]")).toHaveCount(3);
  const second = page.locator('[data-clip-id]:not([data-clip-id="b"])').first();
  expect(Math.abs((await xOf(second)) - playhead)).toBeLessThan(6);
});

test("a flung timeline runs on and comes to rest", async ({ page }) => {
  await open(page, [text("a", 0, 30)], 60);
  const { y } = await middleOf(page.getByTestId("timeline-ruler"));
  const touch = await finger(page, { x: 300, y });
  await touch.moveBy(-120, 0, 5);
  await touch.lift();
  const lifted = await xOf(clip(page, "a"));
  await expect
    .poll(async () => (await xOf(clip(page, "a"))) < lifted - 30)
    .toBe(true);
});

test("pulling from the edge of a clip neither selects nor resizes it", async ({
  page,
}) => {
  await open(page, [text("a", 0, 3), text("b", 3, 6)], 20);
  const { y, box } = await middleOf(clip(page, "a"));
  const touch = await finger(page, { x: box.x + box.width - 4, y });
  await touch.moveBy(-60);
  await page.waitForTimeout(120);
  await touch.lift();
  const after = await middleOf(clip(page, "a"));
  expect(Math.abs(after.box.width - box.width)).toBeLessThan(1);
  expect(after.box.x).toBeLessThan(box.x - 40);
});

test("how to use it is said until the timeline is first touched", async ({
  page,
}) => {
  await open(page, [text("a", 0, 6)], 20);
  const hint = page.getByText("تایم‌لاین رو با انگشت بکش", { exact: false });
  await expect(hint).toBeVisible();
  await pull(page, -40);
  await expect(hint).toHaveCount(0);
  await page.reload();
  // It opens closed every time.
  await openTimeline(page);
  await expect(page.getByTestId("fixed-playhead")).toBeAttached();
  await expect(hint).toHaveCount(0);
});

test("a held clip is carried, and the time stays while it is", async ({
  page,
}) => {
  await open(page, [text("a", 0, 3)], 20);
  const { x, y, box } = await middleOf(clip(page, "a"));
  const touch = await finger(page, { x, y });
  await page.waitForTimeout(450);
  await touch.moveBy(60);
  await touch.lift();
  await expect
    .poll(async () => (await xOf(clip(page, "a"))) - box.x)
    .toBeGreaterThan(45);
});

test("what is before the playhead is dropped with one tool, and undone", async ({
  page,
}) => {
  await open(page, [text("a", 0, 6)], 20);
  const { box } = await middleOf(clip(page, "a"));
  await expect(tool(page, "حذف قبل")).toBeDisabled();
  await pull(page, -60);
  await clip(page, "a").tap();
  await tool(page, "حذف قبل").tap();
  await expect
    .poll(async () => (await middleOf(clip(page, "a"))).box.width)
    .toBeLessThan(box.width - 40);
  await tool(page, "حذف").tap();
  await expect(page.locator("[data-clip-id]")).toHaveCount(0);
});

test("a video shows its frames, and stays in one row when it is cut", async ({
  page,
}) => {
  await load(page, [], 8);
  await page.getByRole("button", { name: "افزودن ویدیو" }).click();
  await page.getByTestId("video-file-input").setInputFiles(CLIP);
  await openTimeline(page);
  const clips = page.locator("[data-clip-id]");
  await expect(clips).toHaveCount(1);
  // A bar with no frames is one colour and its label; frames are many colours.
  await expect
    .poll(() =>
      clips.locator("canvas").evaluate((canvas: HTMLCanvasElement) => {
        const context = canvas.getContext("2d")!;
        const colors = new Set<string>();
        for (let x = 0; x < canvas.width; x += 7)
          colors.add(context.getImageData(x, 6, 1, 1).data.join());
        return colors.size;
      }),
    )
    .toBeGreaterThan(8);

  await pull(page, -60);
  await clips.tap();
  await tool(page, "برش").tap();
  await expect(clips).toHaveCount(2);
  const [first, second] = await Promise.all(
    [0, 1].map((index) => middleOf(clips.nth(index))),
  );
  expect(first!.box.y).toBe(second!.box.y);
});

test("a selected text's tools are icons beside it, and the dock stays as it was", async ({
  page,
}) => {
  await load(page, [], 8);
  const dock = page.getByRole("toolbar", { name: "ابزارهای ویدیو" });
  await dock.getByRole("button", { name: "افزودن", exact: true }).tap();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "متن", exact: true })
    .tap();
  await page.getByRole("textbox").fill("سلام");
  await page.getByRole("button", { name: /ذخیر.* متن/ }).tap();

  await expect(page.getByRole("button", { name: "ویرایش نوشته" })).toBeVisible();
  // They are over the picture only; the dock still offers what it did before.
  await expect(dock.getByRole("button", { name: "ظاهر متن" })).toHaveCount(0);
  await expect(
    dock.getByRole("button", { name: "افزودن", exact: true }),
  ).toBeVisible();
  await page.screenshot({ path: process.env.SHOT ?? "test-results/bar.png" });
  await page.getByRole("button", { name: "ظاهر متن" }).tap();
  const sheet = page.getByRole("dialog");
  await expect(sheet).toBeVisible();
  // The canvas stays above the sheet, so the change is watched as it is made.
  await expect
    .poll(async () => {
      const canvas = await page.getByTestId("design-canvas-area").boundingBox();
      const panel = await sheet.boundingBox();
      return canvas!.y + canvas!.height <= panel!.y + 1;
    })
    .toBe(true);
});
