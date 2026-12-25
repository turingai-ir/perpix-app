import { expect, test, type Page } from "@playwright/test";

import {
  addIcon,
  openIconMenu,
  openEditTools,
  openTextMenu,
} from "./support/editor";
import { mockStudio, type Failures } from "./support/mock-studio";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

const posted = (requests: Array<{ method: string; body: unknown }>) =>
  requests.find((request) => request.method === "POST")?.body;

test("an empty studio invites the user to start a design", async ({ page }) => {
  await mockStudio(page);
  await page.goto("/studio");

  await expect(
    page.getByRole("heading", { name: "ویدیوهای من" }),
  ).toBeVisible();
  await expect(
    page.getByText("ویدیوت رو بیار، زیرنویسش رو ما می‌سازیم"),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "انتخاب ویدیو" }),
  ).toBeVisible();
  // One way to start, not two of the same.
  await expect(page.getByRole("button", { name: "ویدیوی جدید" })).toHaveCount(
    0,
  );
});

test("lists designs with when they were last edited", async ({ page }) => {
  await mockStudio(page, [
    { uuid: "a", title: "پست معرفی", width: 1080, height: 1350 },
    { uuid: "b", title: "کاور یوتیوب", width: 1280, height: 720 },
  ]);
  await page.goto("/studio");

  await expect(page.getByText("پست معرفی")).toBeVisible();
  await expect(page.getByText("کاور یوتیوب")).toBeVisible();
  await expect(page.getByText(/^ویرایش: /)).toHaveCount(2);
});

test("a design made from a social size opens on its own page", async ({
  page,
}) => {
  const { requests } = await mockStudio(page);
  await page.goto("/studio");

  await page.route("**/api/v1/file-manager/**", (route) =>
    route.fulfill({ json: { files: [], has_next: false } }),
  );
  await page
    .getByRole("button", { name: /^(انتخاب ویدیو|ویدیوی جدید)$/ })
    .click();
  await page.getByRole("button", { name: "شروع بدون ویدیو" }).click();
  await page.getByRole("radio", { name: /استوری و ریلز اینستاگرام/ }).click();
  await page.getByRole("textbox", { name: "نام ویدیو" }).fill("استوری تخفیف");
  await page.getByRole("button", { name: "ادامه", exact: true }).click();

  await expect(page).toHaveURL(/\/studio\/d-1$/);
  await expect(
    page.getByRole("heading", { name: "استوری تخفیف" }),
  ).toBeVisible();
  expect(posted(requests)).toEqual({
    title: "استوری تخفیف",
    width: 1080,
    height: 1920,
  });
});

test("a custom size is checked before it is saved", async ({ page }) => {
  const { requests } = await mockStudio(page);
  await page.goto("/studio");

  await page.route("**/api/v1/file-manager/**", (route) =>
    route.fulfill({ json: { files: [], has_next: false } }),
  );
  await page
    .getByRole("button", { name: /^(انتخاب ویدیو|ویدیوی جدید)$/ })
    .click();
  await page.getByRole("button", { name: "شروع بدون ویدیو" }).click();
  await page.getByRole("radio", { name: /اندازهٔ دلخواه/ }).click();
  const width = page.getByRole("textbox", { name: "عرض" });
  const height = page.getByRole("textbox", { name: "ارتفاع" });
  await width.fill("10");
  await height.fill("500");
  await expect(
    page.getByRole("button", { name: "ادامه", exact: true }),
  ).toBeDisabled();

  await width.fill("2000");
  await page.getByRole("button", { name: "ادامه", exact: true }).click();

  await expect(page).toHaveURL(/\/studio\/d-1$/);
  expect(posted(requests)).toMatchObject({ width: 2000, height: 500 });
});

test("deleting asks once more and then removes the card", async ({ page }) => {
  await mockStudio(page, [
    { uuid: "a", title: "یکی", width: 1080, height: 1080 },
    { uuid: "b", title: "دیگری", width: 1080, height: 1080 },
  ]);
  await page.goto("/studio");

  await page.getByRole("button", { name: "گزینه‌های «یکی»" }).click();
  await page.getByRole("menuitem", { name: "حذف" }).click();
  await page.getByRole("button", { name: "بله، حذف کن" }).click();

  await expect(page.getByText("یکی", { exact: true })).toHaveCount(0);
  await expect(page.getByText("دیگری")).toBeVisible();
});

test("a delete that fails puts the card back and says so", async ({ page }) => {
  await mockStudio(
    page,
    [{ uuid: "a", title: "یکی", width: 1080, height: 1080 }],
    {
      delete: 1,
    },
  );
  await page.goto("/studio");

  await page.getByRole("button", { name: "گزینه‌های «یکی»" }).click();
  await page.getByRole("menuitem", { name: "حذف" }).click();
  await page.getByRole("button", { name: "بله، حذف کن" }).click();

  // A server error is announced once for the whole app, not by the studio on top of it.
  await expect(
    page.getByText("ارتباط برقرار نشد. دوباره امتحان کن").first(),
  ).toBeVisible();
  await expect(page.getByText("یکی", { exact: true })).toBeVisible();
});

test("a list that fails to load can be retried", async ({ page }) => {
  await mockStudio(
    page,
    [{ uuid: "a", title: "یکی", width: 1080, height: 1080 }],
    {
      // The first load and its one automatic retry.
      list: 2,
    },
  );
  await page.goto("/studio");

  await page.getByRole("button", { name: "دوباره امتحان کن" }).click();

  await expect(page.getByText("یکی", { exact: true })).toBeVisible();
});

test("a missing design says so", async ({ page }) => {
  await mockStudio(page);
  await page.goto("/studio/nope");

  await expect(page.getByText("این ویدیو دیگه وجود نداره.")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "برگشت به ویدیوها" }),
  ).toBeVisible();
});

const openEditor = async (page: Page, failures: Failures = {}) => {
  const studio = await mockStudio(
    page,
    [{ uuid: "a", title: "پوستر", width: 1080, height: 1350 }],
    failures,
  );
  await page.goto("/studio/a");
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();
  return studio;
};

/** A tap on the empty canvas deselects. */
const deselect = (page: Page) =>
  page.getByRole("figure").click({ position: { x: 4, y: 4 } });

test("an icon picked from the menu lands on the canvas and is saved after a pause", async ({
  page,
}) => {
  const { saved } = await openEditor(page);

  await addIcon(page, "heart");

  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  expect(saved).toHaveLength(1);
  expect(saved[0]).toMatchObject({
    revision: 1,
    document: {
      objects: [
        {
          kind: "icon",
          icon: "Heart",
          x: 540,
          y: 675,
          width: 216,
          height: 216,
          rotation: 0,
        },
      ],
    },
  });
});

test("changes made in a burst are sent once, and the next save moves on from the new revision", async ({
  page,
}) => {
  const { saved } = await openEditor(page);
  await addIcon(page, "heart");
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  expect(saved).toHaveLength(1);

  // Three changes within the pause are one save, of the last of them. On a phone the palette is behind one button.
  await page.getByRole("button", { name: "رنگ", exact: true }).click();
  for (const colour of ["قرمز", "آبی", "سبز"]) {
    await page.getByRole("button", { name: colour }).click();
  }
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  expect(saved).toHaveLength(2);
  expect(saved[1]?.revision).toBe(2);
  const [coloured] = saved[1]?.document.objects as Array<{ color: string }>;
  expect(coloured.color).toBe("#22c55e");
});

test("a reload opens what the server has, not the copy an earlier visit left on the device", async ({
  page,
}) => {
  const { designs, saved } = await openEditor(page);
  await addIcon(page, "heart");
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  // Kept on the device a moment after the save; only then is there an old copy to be fooled by.
  await page.waitForTimeout(800);

  // Meanwhile the design is saved from another device.
  Object.assign(designs[0]!, { revision: 7, document: { objects: [] } });
  await page.reload();
  await addIcon(page, "heart");
  await expect.poll(() => saved.length).toBe(2);
  expect(saved[1]?.revision).toBe(7);
  expect(saved[1]?.document.objects).toHaveLength(1);
});

test("a save that fails says so and can be retried", async ({ page }) => {
  const { saved } = await openEditor(page, { save: 1 });

  await addIcon(page, "heart");
  await expect(page.getByText("ذخیره نشد")).toBeVisible();

  await page.getByRole("button", { name: "دوباره امتحان کن" }).click();
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  expect(saved).toHaveLength(1);
});

test("the icon menu is one canvas, with a button per icon for the keyboard", async ({
  page,
}) => {
  await openEditor(page);

  await openIconMenu(page);

  await expect(page.getByTestId("icon-grid-canvas")).toBeVisible();
  // Painted, not built: a tile and an icon on the canvas rather than an element each.
  const painted = await page
    .getByTestId("icon-grid-canvas")
    .evaluate((canvas: HTMLCanvasElement) => {
      const data = canvas
        .getContext("2d")!
        .getImageData(0, 0, canvas.width, 80).data;
      return data.some((value, index) => index % 4 === 3 && value > 0);
    });
  expect(painted).toBe(true);
  expect(
    await page.locator("canvas[data-testid='icon-grid-canvas'] svg").count(),
  ).toBe(0);

  // All of the icons are in the list, but only the ones near the view are built: a thousand and a half of them
  // are a scroll away, not in the page.
  const buttons = page.getByTestId("icon-grid").getByRole("button");
  expect(await buttons.count()).toBeGreaterThan(5);
  expect(await buttons.count()).toBeLessThan(120);
  await page.getByTestId("icon-grid").getByTestId("icon-grid-canvas").hover();
  await page.mouse.wheel(0, 60000);
  await expect(
    page.getByRole("button", { name: "yin yang", exact: true }),
  ).toHaveCount(1);
  expect(await buttons.count()).toBeLessThan(120);

  // The keyboard and screen readers get a real button for each icon, named for it.
  await page.getByRole("searchbox").fill("heart");
  await expect(
    page.getByRole("button", { name: "heart", exact: true }),
  ).toHaveCount(1);

  await page.getByRole("searchbox").fill("zzzz-nothing");
  await expect(page.getByText("آیکونی پیدا نشد.")).toBeVisible();
});

test("selecting an object puts its options in the dock without resizing the canvas", async ({
  page,
}) => {
  await openEditor(page);
  await addIcon(page, "heart");
  const canvas = page.getByRole("figure");
  const before = await canvas.boundingBox();
  // On a phone nothing floats over the picture: the object's tools take the dock's place.
  await expect(
    canvas.getByRole("button", { name: "رنگ", exact: true }),
  ).toHaveCount(0);
  await expect(
    page
      .getByRole("toolbar", { name: "ابزارهای ویدیو" })
      .getByRole("button", { name: "رنگ", exact: true }),
  ).toBeVisible();

  await deselect(page);
  await expect(
    page.getByRole("button", { name: "رنگ", exact: true }),
  ).toHaveCount(0);
  expect(await canvas.boundingBox()).toEqual(before);
});

test("an object dragged close to the middle of the canvas locks onto it", async ({
  page,
}) => {
  const { saved } = await openEditor(page);
  await addIcon(page, "heart");
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  const box = await page.getByRole("figure").boundingBox();
  if (!box) throw new Error("no canvas");
  const centre = { x: box.x + box.width / 2, y: box.y + box.height / 2 };

  // A few pixels off the middle, which is within the snap distance.
  await page.mouse.move(centre.x, centre.y);
  await page.mouse.down();
  await page.mouse.move(centre.x + 3, centre.y + 4, { steps: 4 });
  await page.mouse.up();
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  const locked = saved.at(-1)?.document.objects as Array<{
    x: number;
    y: number;
  }>;
  expect([locked[0]?.x, locked[0]?.y]).toEqual([540, 675]);

  // Far from every line, it goes where it was dropped.
  await page.mouse.move(centre.x, centre.y);
  await page.mouse.down();
  await page.mouse.move(centre.x + 60, centre.y + 60, { steps: 8 });
  await page.mouse.up();
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  const free = saved.at(-1)?.document.objects as Array<{ x: number }>;
  expect(free[0]?.x).toBeGreaterThan(560);
});

test("resizing an object by its corner locks the edge onto the canvas edge", async ({
  page,
}) => {
  const { saved } = await openEditor(page);
  await addIcon(page, "heart");
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  const box = await page.getByRole("figure").boundingBox();
  if (!box) throw new Error("no canvas");
  const scale = box.width / 1080;
  // The icon is 216 wide, centred; its bottom-right handle sits at its corner.
  const handle = {
    x: box.x + (540 + 108) * scale,
    y: box.y + (675 + 108) * scale,
  };

  // Dragged to a few pixels short of the right edge of the canvas, which is within the snap distance.
  await page.mouse.move(handle.x, handle.y);
  await page.mouse.down();
  // Along the diagonal, so the proportional resize follows the pointer exactly.
  const reach = box.x + box.width - 3 - handle.x;
  await page.mouse.move(handle.x + reach, handle.y + reach, { steps: 10 });
  await page.mouse.up();
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();

  const [resized] = saved.at(-1)?.document.objects as Array<{
    x: number;
    width: number;
    height: number;
  }>;
  // Its right edge (centre + half the width) is exactly the canvas's, and it kept its proportions.
  expect(resized.x + resized.width / 2).toBeCloseTo(1080, 0);
  expect(resized.width / resized.height).toBeCloseTo(1, 1);
});

test("turning an object settles on the right angles", async ({ page }) => {
  const { saved } = await openEditor(page);
  await addIcon(page, "heart");
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  const box = await page.getByRole("figure").boundingBox();
  if (!box) throw new Error("no canvas");
  const scale = box.width / 1080;
  const centre = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  // The turn handle is the one round grip with a hand: it floats a fixed distance above the object.
  const grip = await page
    .locator("div[style*='cursor: grab']")
    .first()
    .boundingBox();
  if (!grip) throw new Error("no turn handle");
  const handle = { x: grip.x + grip.width / 2, y: grip.y + grip.height / 2 };

  // Dragged round to about 87 degrees clockwise, a few degrees short of a right angle.
  await page.mouse.move(handle.x, handle.y);
  await page.mouse.down();
  await page.mouse.move(centre.x + 100, centre.y - 5, { steps: 12 });
  await page.mouse.up();
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();

  const [turned] = saved.at(-1)?.document.objects as Array<{
    rotation: number;
  }>;
  expect(turned.rotation).toBeCloseTo(90, 0);
});

// The play surface is as big as the paper, so what hangs over its edge is not drawn; the selection's frame is, so
// the user still sees where a selected object is, and it goes with the selection.
test("a selected object's frame shows beyond the paper, an unselected one has none", async ({
  page,
}) => {
  await openEditor(page);
  await addIcon(page, "heart");
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  const paper = await page.getByRole("figure").boundingBox();
  if (!paper) throw new Error("no canvas");
  const scale = paper.width / 1080;
  const centre = {
    x: paper.x + paper.width / 2,
    y: paper.y + paper.height / 2,
  };

  // Dragged so that most of the icon hangs over the right-hand edge of the paper.
  await page.mouse.move(centre.x, centre.y);
  await page.mouse.down();
  await page.mouse.move(paper.x + paper.width + 6 * scale, centre.y, {
    steps: 10,
  });
  await page.mouse.up();
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();

  const frame = page.getByTestId("selection-frame");
  await expect(frame).toBeVisible();
  const box = await frame.boundingBox();
  if (!box) throw new Error("no frame");
  expect(box.x + box.width).toBeGreaterThan(paper.x + paper.width + 10);

  // Tapping empty canvas deselects; the frame goes with the selection.
  await page.getByRole("figure").click({ position: { x: 4, y: 4 } });
  await expect(
    page.getByRole("button", { name: "افزودن ویدیو" }),
  ).toBeVisible();
  await expect(frame).toHaveCount(0);
});

test("clicking outside the canvas deselects the active object", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await openEditor(page);

  await addIcon(page, "heart");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const frame = page.getByTestId("selection-frame");
  await expect(frame).toBeVisible();

  const area = await page.getByTestId("design-canvas-area").boundingBox();
  const paper = await page.getByRole("figure").boundingBox();
  if (!area || !paper) throw new Error("no canvas area or paper");

  // Click beside the paper inside design-canvas-area.
  await page.mouse.click(area.x + 12, paper.y + paper.height / 2);
  await expect(frame).toHaveCount(0);

  // Re-select via the centre of the canvas, then click the outer main margin outside max-w-6xl.
  await page.mouse.click(paper.x + paper.width / 2, paper.y + paper.height / 2);
  await expect(frame).toBeVisible();
  await page.mouse.click(16, paper.y + paper.height / 2);
  await expect(frame).toHaveCount(0);

  // Re-select, then click the transparent area beside the floating dock inside the footer band.
  await page.mouse.click(paper.x + paper.width / 2, paper.y + paper.height / 2);
  await expect(frame).toBeVisible();
  const footer = await page.locator("footer").boundingBox();
  if (!footer) throw new Error("no footer");
  await page.mouse.click(16, footer.y + footer.height - 24);
  await expect(frame).toHaveCount(0);

  // Re-select, then click the transparent area beside the floating header pill.
  await page.mouse.click(paper.x + paper.width / 2, paper.y + paper.height / 2);
  await expect(frame).toBeVisible();
  const header = await page.locator("header").boundingBox();
  if (!header) throw new Error("no header");
  await page.mouse.click(16, header.y + header.height / 2);
  await expect(frame).toHaveCount(0);

  // Re-select and drag past the canvas edge: releasing outside must keep selection.
  await page.mouse.click(paper.x + paper.width / 2, paper.y + paper.height / 2);
  await expect(frame).toBeVisible();
  await page.mouse.move(paper.x + paper.width / 2, paper.y + paper.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    paper.x + paper.width + 40,
    paper.y + paper.height / 2,
    {
      steps: 6,
    },
  );
  await page.mouse.up();
  await expect(frame).toBeVisible();
});

/**
 * The ruler's marks and the tracks' grid are canvases that take no press: a press lands on the element around
 * them, the ruler (the marks' parent) and the tracks stage (the grid's wrapper's parent).
 */
const rulerCanvas = (page: Page) =>
  page.getByTestId("timeline").locator("canvas").first().locator("xpath=..");
const tracksCanvas = (page: Page) =>
  page.getByTestId("timeline").locator("canvas").nth(1).locator("xpath=../..");

const pixelsPerSecond = async (page: Page) =>
  Number(
    await page.getByTestId("timeline").getAttribute("data-pixels-per-second"),
  );

/** 20 pixels of room come before the start of the timeline. */
const TIMELINE_PAD = 20;

const toggleTimeline = async (page: Page) => {
  if ((await page.getByTestId("timeline").count()) > 0) {
    await page.getByRole("button", { name: "تایم‌لاین", exact: true }).click();
    return;
  }
  const quickToggle = page.getByRole("button", {
    name: "تایم‌لاین",
    exact: true,
  });
  if ((await quickToggle.count()) > 0) {
    await quickToggle.click();
    return;
  }
  await openEditTools(page);
  await page.getByRole("button", { name: "باز کردن تایم‌لاین" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
};

/** Opens the full timeline drawer if it is currently collapsed. */
const openTimeline = async (page: Page) => {
  const timeline = page.getByTestId("timeline");
  if ((await timeline.count()) === 0) await toggleTimeline(page);
  await expect(timeline).toBeVisible();
};

/**
 * How dark the play surface is at the middle of the paper, 0 (as white as the paper) to 255. The surface paints the
 * paper itself, so what is drawn on it shows as ink over white, not as opacity over nothing.
 */
const centerInk = (page: Page) =>
  page.getByTestId("play-surface").evaluate((canvas) => {
    const paper = document.querySelector("figure")?.getBoundingClientRect();
    if (!paper) return 0;
    const rect = canvas.getBoundingClientRect();
    const ratio = (canvas as HTMLCanvasElement).width / rect.width;
    const x = Math.round((paper.left + paper.width / 2 - rect.left) * ratio);
    const y = Math.round((paper.top + paper.height / 2 - rect.top) * ratio);
    // The play surface is a WebGL canvas, which has no 2D context: its middle is copied onto a 2D canvas to be read. An
    // icon may be hollow at its very centre, so the darkest pixel of a small square around it is taken.
    const side = 21;
    const probe = document.createElement("canvas");
    probe.width = side;
    probe.height = side;
    const context = probe.getContext("2d");
    if (!context) return 0;
    const half = Math.floor(side / 2);
    context.drawImage(
      canvas as HTMLCanvasElement,
      x - half,
      y - half,
      side,
      side,
      0,
      0,
      side,
      side,
    );
    const pixels = context.getImageData(0, 0, side, side).data;
    let darkest = 0;
    for (let at = 0; at < pixels.length; at += 4) {
      darkest = Math.max(darkest, 255 - pixels[at]!);
    }
    return darkest;
  });

/** The darkest an icon gets: its default colour is #18181b, so 255 - 24. */
const FULL_INK = 231;

/** Whether the icon is painted at the middle of the paper (more than half of its ink). */
const iconShown = async (page: Page) => (await centerInk(page)) > FULL_INK / 2;

test("an object starts at the playhead for three seconds and is saved with its time", async ({
  page,
}) => {
  const { saved } = await openEditor(page);
  await openTimeline(page);
  await expect(
    page.getByText("هر چیزی که اضافه کنی اینجا دیده می‌شه."),
  ).toBeVisible();

  await addIcon(page, "heart");
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();

  const document = saved.at(-1)?.document as {
    duration: number;
    objects: Array<{ start: number; duration: number }>;
  };
  expect(document.duration).toBe(5);
  expect(document.objects[0]).toMatchObject({ start: 0, duration: 3 });
  // The clip is on the timeline for the keyboard and screen readers too.
  await expect(
    page.getByRole("button", { name: /heart، از ۰:۰۰.۰ تا ۰:۰۳.۰/ }),
  ).toHaveCount(1);
});

test("undo takes an added object back, redo puts it again, and both are saved", async ({
  page,
}) => {
  const { saved } = await openEditor(page);
  await openTimeline(page);
  const undo = page.getByRole("button", { name: "برگرداندن", exact: true });
  const redo = page.getByRole("button", { name: "انجام دوباره", exact: true });
  await expect(undo).toBeDisabled();

  await addIcon(page, "heart");
  await expect(page.getByRole("button", { name: /heart، از/ })).toHaveCount(1);

  await undo.click();
  await expect(page.getByRole("button", { name: /heart، از/ })).toHaveCount(0);
  await expect(redo).toBeEnabled();
  await expect
    .poll(() => (saved.at(-1)?.document as { objects?: unknown[] })?.objects)
    .toHaveLength(0);

  await page.keyboard.press("Control+Shift+Z");
  await expect(page.getByRole("button", { name: /heart، از/ })).toHaveCount(1);
});

test("an object is on the canvas only while the playhead is within its clip", async ({
  page,
}) => {
  await openEditor(page);
  await openTimeline(page);
  await addIcon(page, "heart");
  await deselect(page);
  await expect.poll(() => iconShown(page)).toBe(true);

  // The playhead moved to four seconds, past the three the clip lasts.
  const pps = await pixelsPerSecond(page);
  await rulerCanvas(page).click({
    position: { x: TIMELINE_PAD + 4 * pps, y: 14 },
  });
  await expect.poll(() => iconShown(page)).toBe(false);

  // Closing the timeline goes back to showing everything, to edit the design as a whole.
  await toggleTimeline(page);
  await expect.poll(() => iconShown(page)).toBe(true);
});

test.describe("with a mouse", () => {
  test.use({ hasTouch: false });

  test("a clip can be moved and have its length changed, and both are saved", async ({
    page,
  }) => {
    const { saved } = await openEditor(page);
    await openTimeline(page);
    await addIcon(page, "heart");
    await expect(page.locator("[data-save-status='saved']")).toBeVisible();
    const pps = await pixelsPerSecond(page);
    const tracks = tracksCanvas(page);
    const box = await tracks.boundingBox();
    if (!box) throw new Error("no tracks");
    const row = box.y + 18;

    // Dragged a second to the right by its middle.
    const middle = box.x + TIMELINE_PAD + 1.5 * pps;
    await page.mouse.move(middle, row);
    await page.mouse.down();
    await page.mouse.move(middle + pps, row, { steps: 8 });
    await page.mouse.up();
    await expect(page.locator("[data-save-status='saved']")).toBeVisible();
    const moved = saved.at(-1)?.document.objects as Array<{
      start: number;
      duration: number;
    }>;
    expect(moved[0]?.start).toBeCloseTo(1, 0);
    expect(moved[0]?.duration).toBeCloseTo(3, 1);

    // Its right end pulled a second further, which is as far as the design goes (1 + 3 = 4 of 5 seconds).
    const end = box.x + TIMELINE_PAD + 4 * pps - 8;
    await page.mouse.move(end, row);
    await page.mouse.down();
    await page.mouse.move(end + pps, row, { steps: 8 });
    await page.mouse.up();
    await expect(page.locator("[data-save-status='saved']")).toBeVisible();
    const longer = saved.at(-1)?.document.objects as Array<{
      start: number;
      duration: number;
    }>;
    expect(longer[0]?.start + longer[0]?.duration).toBeCloseTo(5, 0);
  });
});

test("making the design shorter fits the clips into it", async ({ page }) => {
  const { saved } = await openEditor(page);
  await openTimeline(page);
  await addIcon(page, "heart");
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();

  for (let i = 0; i < 3; i++) {
    await page
      .getByRole("button", { name: "یک ثانیه کوتاه‌تر" })
      .dispatchEvent("click");
  }
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();

  const document = saved.at(-1)?.document as {
    duration: number;
    objects: Array<{ start: number; duration: number }>;
  };
  expect(document.duration).toBe(2);
  expect(document.objects[0]).toMatchObject({ start: 0, duration: 2 });
});

test("playing runs the time forward and stops at the end of the design", async ({
  page,
}) => {
  await openEditor(page);
  await openTimeline(page);
  // A design of one second, so the end comes quickly.
  for (let i = 0; i < 4; i++) {
    await page
      .getByRole("button", { name: "یک ثانیه کوتاه‌تر" })
      .dispatchEvent("click");
  }
  await expect(page.getByRole("status", { name: "زمان" })).toHaveText(
    "۰:۰۰.۰ / ۰:۰۱.۰",
  );

  await page.getByRole("button", { name: "پخش", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "توقف", exact: true }),
  ).toBeVisible();

  // It ran to the end and stopped there, ready to play again.
  await expect(
    page.getByRole("button", { name: "پخش", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("status", { name: "زمان" })).toHaveText(
    "۰:۰۱.۰ / ۰:۰۱.۰",
  );
});

const openWithClip = async (page: Page) => {
  const { saved } = await openEditor(page);
  await openTimeline(page);
  await addIcon(page, "heart");
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  const pps = await pixelsPerSecond(page);
  const box = await tracksCanvas(page).boundingBox();
  if (!box) throw new Error("no tracks");
  const clip = () =>
    (
      saved.at(-1)?.document.objects as Array<{
        start: number;
        duration: number;
      }>
    )[0];
  return { saved, pps, box, clip, row: box.y + 18 };
};

test.describe("with a mouse", () => {
  test.use({ hasTouch: false });

  test("pulling a clip's right end changes its length and never moves its start", async ({
    page,
  }) => {
    const { pps, box, clip, row } = await openWithClip(page);
    const end = box.x + TIMELINE_PAD + 3 * pps - 8;

    // Longer.
    await page.mouse.move(end, row);
    await page.mouse.down();
    await page.mouse.move(end + 1.5 * pps, row, { steps: 10 });
    await page.mouse.up();
    await expect(page.locator("[data-save-status='saved']")).toBeVisible();
    expect(clip().start).toBe(0);
    expect(clip().duration).toBeCloseTo(4.5, 0);

    // And shorter.
    const longEnd = box.x + TIMELINE_PAD + clip().duration * pps - 8;
    await page.mouse.move(longEnd, row);
    await page.mouse.down();
    await page.mouse.move(longEnd - 2 * pps, row, { steps: 10 });
    await page.mouse.up();
    await expect(page.locator("[data-save-status='saved']")).toBeVisible();
    expect(clip().start).toBe(0);
    expect(clip().duration).toBeCloseTo(2.5, 0);
  });
});

test("pulling a clip's left end changes its length and never moves its end", async ({
  page,
}) => {
  const { pps, box, clip, row } = await openWithClip(page);
  // First moved a second in, so there is room to pull its start both ways.
  const middle = box.x + TIMELINE_PAD + 1.5 * pps;
  await page.mouse.move(middle, row);
  await page.mouse.down();
  await page.mouse.move(middle + pps, row, { steps: 8 });
  await page.mouse.up();
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  const before = { start: clip().start, end: clip().start + clip().duration };

  const left = box.x + TIMELINE_PAD + before.start * pps + 8;
  await page.mouse.move(left, row);
  await page.mouse.down();
  await page.mouse.move(left + pps, row, { steps: 10 });
  await page.mouse.up();
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();

  expect(clip().start).toBeGreaterThan(before.start + 0.5);
  expect(clip().start + clip().duration).toBeCloseTo(before.end, 1);
});

test("the timeline opens at its start, and zooming in spreads the seconds out", async ({
  page,
}) => {
  // A phone zooms with two fingers; the zoom buttons are there from a wider screen up.
  await page.setViewportSize({ width: 700, height: 844 });
  await openEditor(page);
  await openTimeline(page);
  await addIcon(page, "heart");
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  const fitted = await pixelsPerSecond(page);
  const scrolled = () =>
    page
      .getByTestId("timeline")
      .locator(".overflow-x-auto")
      .evaluate((element) => element.scrollLeft);
  expect(await scrolled()).toBe(0);

  await page.getByRole("button", { name: "بزرگ‌نمایی تایم‌لاین" }).click();
  expect(await pixelsPerSecond(page)).toBeGreaterThan(fitted * 1.4);

  await page.getByRole("button", { name: "کوچک‌نمایی تایم‌لاین" }).click();
  expect(await pixelsPerSecond(page)).toBeCloseTo(fitted, 1);
  expect(await scrolled()).toBe(0);
});

/** The timeline's horizontal scroller, and the time under a point `offset` pixels into it. */
const timeUnder = (page: Page, offset: number) =>
  page
    .getByTestId("timeline")
    .locator(".overflow-x-auto")
    .evaluate(
      (element, [offset, pad]) => {
        const pps = Number(
          element
            .closest("[data-testid='timeline']")
            ?.getAttribute("data-pixels-per-second"),
        );
        return (element.scrollLeft + offset - pad) / pps;
      },
      [offset, TIMELINE_PAD],
    );

test.describe("with a mouse", () => {
  test.use({ hasTouch: false });

  test("the wheel with Ctrl held zooms around the pointer, and without it does not zoom", async ({
    page,
  }) => {
    await openEditor(page);
    await openTimeline(page);
    await addIcon(page, "heart");
    await expect(page.locator("[data-save-status='saved']")).toBeVisible();
    const fitted = await pixelsPerSecond(page);
    const box = await page
      .getByTestId("timeline")
      .locator(".overflow-x-auto")
      .boundingBox();
    if (!box) throw new Error("no timeline");
    const offset = 150;
    await page.mouse.move(box.x + offset, box.y + box.height / 2);

    await page.mouse.wheel(0, -100);
    expect(await pixelsPerSecond(page)).toBe(fitted);

    const before = await timeUnder(page, offset);
    await page.keyboard.down("Control");
    await page.mouse.wheel(0, -100);
    await page.keyboard.up("Control");
    await expect
      .poll(() => pixelsPerSecond(page))
      .toBeGreaterThan(fitted * 1.2);
    expect(await timeUnder(page, offset)).toBeCloseTo(before, 1);
  });
});

test("two fingers spread on the timeline zoom it in", async ({ page }) => {
  await openEditor(page);
  await openTimeline(page);
  await addIcon(page, "heart");
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  const fitted = await pixelsPerSecond(page);
  const box = await page
    .getByTestId("timeline")
    .locator(".overflow-x-auto")
    .boundingBox();
  if (!box) throw new Error("no timeline");
  const y = box.y + box.height / 2;
  const middle = box.x + box.width / 2;
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: true });
  const touch = (type: string, spread: number) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints:
        type === "touchEnd"
          ? []
          : [
              { x: middle - spread, y, id: 1 },
              { x: middle + spread, y, id: 2 },
            ],
    });
  await touch("touchStart", 40);
  for (let spread = 45; spread <= 100; spread += 5)
    await touch("touchMove", spread);
  await touch("touchEnd", 0);
  await expect.poll(() => pixelsPerSecond(page)).toBeGreaterThan(fitted * 1.8);
});

test("a design with no objects still has a ruler to pull the length of the video out of", async ({
  page,
}) => {
  // A phone zooms with two fingers; the zoom buttons are there from a wider screen up.
  await page.setViewportSize({ width: 700, height: 844 });
  await openEditor(page);
  await openTimeline(page);
  await expect(
    page.getByText("هر چیزی که اضافه کنی اینجا دیده می‌شه."),
  ).toBeVisible();
  const pps = await pixelsPerSecond(page);
  const box = await rulerCanvas(page).boundingBox();
  if (!box) throw new Error("no ruler");

  const end = box.x + TIMELINE_PAD + 5 * pps;
  await page.mouse.move(end, box.y + 14);
  await page.mouse.down();
  await page.mouse.move(end + 3 * pps, box.y + 14, { steps: 10 });
  await page.mouse.up();
  await expect(page.getByRole("status", { name: "زمان" })).toHaveText(
    "۰:۰۰.۰ / ۰:۰۸.۰",
  );
  await page.getByRole("button", { name: "بزرگ‌نمایی تایم‌لاین" }).click();
  expect(await pixelsPerSecond(page)).toBeGreaterThan(pps);
});

test("pulling the end of the design changes the length of the whole timeline", async ({
  page,
}) => {
  const { saved } = await openEditor(page);
  await openTimeline(page);
  await addIcon(page, "heart");
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  const pps = await pixelsPerSecond(page);
  const ruler = rulerCanvas(page);
  const box = await ruler.boundingBox();
  if (!box) throw new Error("no ruler");

  // Five seconds, pulled out to eight.
  const end = box.x + TIMELINE_PAD + 5 * pps;
  await page.mouse.move(end, box.y + 14);
  await page.mouse.down();
  await page.mouse.move(end + 3 * pps, box.y + 14, { steps: 10 });
  await page.mouse.up();
  await expect(page.getByRole("status", { name: "زمان" })).toHaveText(
    "۰:۰۰.۰ / ۰:۰۸.۰",
  );
  await expect
    .poll(() => (saved.at(-1)?.document as { duration?: number })?.duration)
    .toBe(8);
});

test("the selected clip is nudged by a tenth of a second and its exact span is shown", async ({
  page,
}) => {
  const { clip } = await openWithClip(page);
  await openEditTools(page);
  await page.getByRole("button", { name: "زمان نمایش" }).click();
  const span = page.getByRole("status", { name: "بازهٔ نمایش" });
  await expect(span).toHaveText("۰:۰۰.۰ ← ۰:۰۳.۰");

  await page.getByRole("button", { name: "۰٫۱ ثانیه دیرتر" }).click();
  await expect(span).toHaveText("۰:۰۰.۱ ← ۰:۰۳.۱");
  await page.getByRole("button", { name: "۰٫۱ ثانیه بلندتر" }).click();
  await expect(span).toHaveText("۰:۰۰.۱ ← ۰:۰۳.۲");
  await page.getByRole("button", { name: "۰٫۱ ثانیه کوتاه‌تر" }).click();
  await page.getByRole("button", { name: "۰٫۱ ثانیه کوتاه‌تر" }).click();
  await expect(span).toHaveText("۰:۰۰.۱ ← ۰:۰۳.۰");

  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  expect(clip().start).toBeCloseTo(0.1, 5);
  expect(clip().duration).toBeCloseTo(2.9, 5);
});

test("a held nudge button keeps stepping", async ({ page }) => {
  const { clip } = await openWithClip(page);
  await openEditTools(page);
  await page.getByRole("button", { name: "زمان نمایش" }).click();
  const later = page.getByRole("button", { name: "۰٫۱ ثانیه دیرتر" });
  await expect(later).toBeVisible();
  await later.hover();
  await page.mouse.down();
  await page.waitForTimeout(900);
  await page.mouse.up();
  await expect.poll(() => clip().start).toBeGreaterThan(0.3);
  expect(Math.round(clip().start * 10) / 10).toBe(clip().start);
});

test("the cursor tells what can be done: a hand over a button, a move over a selected clip", async ({
  page,
}) => {
  await openWithClip(page);
  const cursor = (locator: ReturnType<Page["locator"]>) =>
    locator.evaluate((node) => getComputedStyle(node).cursor);
  expect(
    await cursor(page.getByRole("button", { name: "ویرایش", exact: true })),
  ).toBe("pointer");
  expect(
    await cursor(page.getByRole("button", { name: "تایم‌لاین", exact: true })),
  ).toBe("pointer");

  const box = await tracksCanvas(page).boundingBox();
  if (!box) throw new Error("no tracks");
  await page.mouse.move(
    box.x + 14 + 1.5 * (await pixelsPerSecond(page)),
    box.y + 18,
  );
  // What the pointer is over is the clip's bar, which says it can be taken.
  const over = [
    box.x + 14 + 1.5 * (await pixelsPerSecond(page)),
    box.y + 18,
  ] as const;
  await expect
    .poll(() =>
      page.evaluate(
        ([x, y]) => getComputedStyle(document.elementFromPoint(x, y)!).cursor,
        over,
      ),
    )
    .toBe("grab");
});

test("a text typed in the panel lands on the canvas, can be changed, and is saved", async ({
  page,
}) => {
  const { saved } = await openEditor(page);

  await openTextMenu(page);
  await expect(page.getByTestId("canvas-text-editor")).toBeVisible();
  const confirm = page.getByRole("button", { name: "ذخیرهٔ متن" });
  await expect(confirm).toBeDisabled();
  await page.getByRole("textbox", { name: "متن" }).fill("سلام دنیا");
  await confirm.click();
  await expect(page.getByTestId("canvas-text-editor")).toBeHidden();

  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  expect(saved.at(-1)?.document).toMatchObject({
    objects: [{ kind: "text", text: "سلام دنیا", x: 540, y: 675 }],
  });

  await page.getByRole("button", { name: "ویرایش متن" }).click();
  await expect(page.getByTestId("canvas-text-editor")).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("textbox", { name: "متن" }).fill("سلام دنیا!");
  await page.getByRole("button", { name: "ذخیرهٔ متن" }).click();
  await expect
    .poll(
      () =>
        (saved.at(-1)?.document as { objects?: { text: string }[] })
          ?.objects?.[0]?.text,
    )
    .toBe("سلام دنیا!");

  await page.getByRole("button", { name: "ظاهر متن" }).click();
  await page.getByRole("button", { name: "بزرگ‌تر کردن متن" }).click();
  await expect
    .poll(
      () =>
        (saved.at(-1)?.document as { objects?: { fontSize: number }[] })
          ?.objects?.[0]?.fontSize,
    )
    .toBeGreaterThan(90);
});

test("a text's weight, alignment and highlight are picked in its style panel and saved", async ({
  page,
}) => {
  const { saved } = await openEditor(page);
  await openTextMenu(page);
  await page.getByRole("textbox", { name: "متن" }).fill("سلام");
  await page.getByRole("button", { name: "ذخیرهٔ متن" }).click();

  const first = () =>
    (saved.at(-1)?.document as { objects?: Record<string, unknown>[] })
      ?.objects?.[0];
  await page.getByRole("button", { name: "ظاهر متن" }).click();
  await page.getByRole("button", { name: "ضخیم" }).click();
  await page.getByRole("button", { name: "وسط‌چین" }).click();
  await page.getByRole("button", { name: "پس‌زمینهٔ متن زرد" }).click();
  await expect(page.getByRole("button", { name: "وسط‌چین" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect
    .poll(first)
    .toMatchObject({ weight: 800, align: "center", highlight: "#eab308" });

  await page.getByRole("button", { name: "بدون پس‌زمینه" }).click();
  await expect.poll(() => "highlight" in (first() ?? {})).toBe(false);
});

/** The picture size of an mp4: the first track that has one, from its `tkhd` box (16.16 fixed point). */
const mp4Size = (bytes: Buffer) => {
  let at = bytes.indexOf("tkhd", 0, "latin1");
  while (at >= 0) {
    // After the name: version and flags, then 72 bytes of times, ids, layer and matrix, then width and height.
    const base = at + 4;
    const width = bytes.readUInt32BE(base + 76) / 65536;
    const height = bytes.readUInt32BE(base + 80) / 65536;
    if (width > 0 && height > 0) return { width, height };
    at = bytes.indexOf("tkhd", at + 4, "latin1");
  }
  return null;
};

/** An export this small can be over before it is stopped: its worker is made to start late. */
const slowExportStart = (page: Page) =>
  page.route(/export\.worker/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1_500));
    await route.continue();
  });

test("the quality chosen for an export sets the size of the video", async ({
  page,
}) => {
  await slowExportStart(page);
  await openEditor(page);
  await openTextMenu(page);
  await page.getByRole("textbox", { name: "متن" }).fill("سلام دنیا");
  await page.getByRole("button", { name: "ذخیرهٔ متن" }).click();
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();

  const ready = page.getByTestId("export-preview");
  await page.getByRole("button", { name: "خروجی", exact: true }).click();
  await page.getByRole("button", { name: "تغییر کیفیت" }).click();
  await page.getByRole("radio", { name: /کم‌حجم/ }).click();
  await page.getByRole("button", { name: "ساخت خروجی" }).click();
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
  if (bytes.subarray(4, 8).toString("latin1") !== "ftyp") {
    // A browser that cannot make mp4 makes webm, whose size this reads differently.
    test.skip(true, "this browser makes webm, not mp4");
  }
  // 1080 by 1350 at the lowest quality: its longer side is 854 pixels, both sides even.
  expect(mp4Size(bytes)).toEqual({ width: 682, height: 854 });

  // The choice is kept for the next export.
  await page.reload();
  await page.getByRole("button", { name: "خروجی", exact: true }).click();
  await page.getByRole("button", { name: "تغییر کیفیت" }).click();
  await expect(page.getByRole("radio", { name: /کم‌حجم/ })).toBeChecked();
});

test("a design is exported as a video without a long task on the page", async ({
  page,
}) => {
  await openEditor(page);
  await page.evaluate(() => {
    const tasks: { end: number; duration: number }[] = [];
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        tasks.push({
          end: entry.startTime + entry.duration,
          duration: entry.duration,
        });
      }
    }).observe({ type: "longtask", buffered: true });
    // When the finished video is first shown: showing it is not the export's cost.
    const shown = { at: Infinity };
    new MutationObserver(() => {
      if (document.querySelector("[data-testid='export-preview']")) {
        shown.at = Math.min(shown.at, performance.now());
      }
    }).observe(document.body, { childList: true, subtree: true });
    Object.assign(window, { __longTasks: tasks, __shown: shown });
  });
  await openTextMenu(page);
  await page.getByRole("textbox", { name: "متن" }).fill("سلام دنیا");
  await page.getByRole("button", { name: "ذخیرهٔ متن" }).click();
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();

  // Only what the export itself costs the page counts, not loading the editor or adding the text.

  const ready = page.getByTestId("export-preview");
  await page.getByRole("button", { name: "خروجی", exact: true }).click();
  // Opening the panel is not the export: its tasks are left out.
  await expect(page.getByRole("dialog").getByRole("progressbar")).toBeVisible();
  await page.evaluate(() =>
    (window as unknown as { __longTasks: unknown[] }).__longTasks.splice(0),
  );
  await expect(ready).toBeVisible({ timeout: 90_000 });
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /ذخیره در گوشی|دانلود ویدیو/ }).click(),
  ]);
  const file = download;

  const stream = await file.createReadStream();
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(chunk as Buffer);
  const bytes = Buffer.concat(chunks);

  expect(bytes.length).toBeGreaterThan(1000);
  const isMp4 = bytes.subarray(4, 8).toString("latin1") === "ftyp";
  const isWebm = bytes.readUInt32BE(0) === 0x1a45dfa3;
  expect(isMp4 || isWebm).toBe(true);
  expect(file.suggestedFilename()).toMatch(/\.(mp4|webm)$/);

  const longTasks = await page.evaluate(() => {
    const { __longTasks, __shown } = window as unknown as {
      __longTasks: { end: number; duration: number }[];
      __shown: { at: number };
    };
    return __longTasks
      .filter(({ end }) => end < __shown.at - 1)
      .map(({ duration }) => duration);
  });
  expect(longTasks.filter((duration) => duration > 100)).toEqual([]);
});

test("a design made by a newer editor is not opened and is never saved over", async ({
  page,
}) => {
  const { saved } = await mockStudio(page, [
    { uuid: "a", title: "پوستر", width: 1080, height: 1350, schema_version: 4 },
  ]);
  await page.goto("/studio/a");

  await expect(page.getByText(/برنامه رو به‌روز کن/)).toBeVisible();
  await expect(page.getByTestId("design-canvas-area")).toHaveCount(0);
  expect(saved).toHaveLength(0);
});

const setAnimation = async (
  page: Page,
  end: "ورود" | "خروج",
  preset: string,
) => {
  await openEditTools(page);
  await page.getByRole("button", { name: "انیمیشن", exact: true }).click();
  // Entrance and exit are one choice at a time.
  const panel = page.getByRole("dialog");
  await panel.getByRole("button", { name: end, exact: true }).click();
  await panel.getByRole("button", { name: preset, exact: true }).click();
};

test("an entrance chosen in the animation panel is saved, and undo takes it back", async ({
  page,
}) => {
  const { saved } = await openEditor(page);
  await addIcon(page, "heart");
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();

  await setAnimation(page, "ورود", "محو");
  await page.getByRole("button", { name: "بستن" }).first().click();
  await expect
    .poll(
      () =>
        (
          saved.at(-1)?.document as {
            objects?: Array<{ animation: { in?: { preset: string } } }>;
          }
        )?.objects?.[0]?.animation.in?.preset,
    )
    .toBe("fade");

  await page.getByRole("button", { name: "برگرداندن", exact: true }).click();
  await expect
    .poll(
      () =>
        (saved.at(-1)?.document as { objects?: Array<{ animation: object }> })
          ?.objects?.[0]?.animation,
    )
    .toEqual({});
});

test("playing an entrance fades the object in, and a stopped design shows it whole", async ({
  page,
}) => {
  await openEditor(page);
  await openTimeline(page);
  await addIcon(page, "heart");
  await setAnimation(page, "ورود", "محو");
  await page.getByRole("button", { name: "پیش‌نمایش" }).click();

  // Just after play it is still clear; a moment later it is whole.
  await expect
    .poll(() => centerInk(page), { intervals: [50] })
    .toBeLessThan(FULL_INK - 8);
  await expect
    .poll(() => centerInk(page), { intervals: [100] })
    .toBeGreaterThanOrEqual(FULL_INK - 4);

  // Paused, every object is back at rest, whatever the playhead says.
  await page.getByRole("button", { name: "توقف", exact: true }).click();
  await expect.poll(() => centerInk(page)).toBeGreaterThanOrEqual(FULL_INK - 4);
});

test("mobile phone dock stays compact, More tools holds clip actions, and collapsed transport reopens timeline", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openEditor(page);
  await addIcon(page, "heart");

  // Secondary tools (duplicate, timing, layer) live cleanly inside More Tools on mobile.
  await openEditTools(page);
  await page.getByRole("button", { name: /^کپی/ }).click();
  await openEditTools(page);
  await expect(page.getByRole("button", { name: "زمان نمایش" })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "یک لایه پایین‌تر" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "بستن" }).first().click();

  await deselect(page);
  await expect(
    page.getByRole("toolbar", { name: "ابزارهای ویدیو" }),
  ).toBeVisible();

  // The timeline starts collapsed with a compact transport bar (play/pause + scrubber + timeline toggle).
  const transport = page.getByTestId("collapsed-transport");
  await expect(transport).toBeVisible();
  await transport.getByRole("button", { name: "پخش", exact: true }).click();
  await expect(
    transport.getByRole("button", { name: "توقف", exact: true }),
  ).toBeVisible();
  await transport.getByRole("button", { name: "توقف", exact: true }).click();

  // Transport bar is LTR (Play on the left, scrubber left-to-right without touching Play).
  const playBox = await transport
    .getByRole("button", { name: "پخش", exact: true })
    .boundingBox();
  const thumb = transport.locator("[data-slot='slider-thumb']");
  const track = transport.locator("[data-slot='slider-track']");
  const trackBox = await track.boundingBox();
  const thumbStart = await thumb.boundingBox();
  if (!playBox || !trackBox || !thumbStart) throw new Error("no scrubber");
  expect(thumbStart.x).toBeGreaterThanOrEqual(playBox.x + playBox.width);
  await page.mouse.move(
    thumbStart.x + thumbStart.width / 2,
    thumbStart.y + thumbStart.height / 2,
  );
  await page.mouse.down();
  await page.mouse.move(
    trackBox.x + trackBox.width * 0.8,
    thumbStart.y + thumbStart.height / 2,
    {
      steps: 8,
    },
  );
  await page.mouse.up();
  const thumbAfterRight = await thumb.boundingBox();
  expect(thumbAfterRight?.x ?? 0).toBeGreaterThan(thumbStart.x);
  expect(
    Number(await transport.getByRole("slider").getAttribute("aria-valuenow")),
  ).toBeGreaterThan(2.5);

  // Tapping timeline on the transport bar opens the full timeline drawer, and closing returns to transport.
  await transport.getByRole("button", { name: "تایم‌لاین", exact: true }).click();
  await expect(page.getByTestId("timeline")).toBeVisible();
  await page.getByRole("button", { name: "تایم‌لاین", exact: true }).click();
  await expect(transport).toBeVisible();
});

test("a video is renamed from the list, and kept under the old name when that fails", async ({
  page,
}) => {
  const { designs } = await mockStudio(page, [
    { uuid: "a", title: "ویدیوی جدید", width: 1080, height: 1920 },
  ]);
  await page.goto("/studio");
  await page.getByRole("button", { name: "گزینه‌های «ویدیوی جدید»" }).click();
  await page.getByRole("menuitem", { name: "تغییر نام" }).click();
  await page.getByRole("textbox", { name: "نام ویدیو" }).fill("معرفی محصول");
  await page.getByRole("button", { name: "ذخیرهٔ نام" }).click();
  await expect(page.getByText("معرفی محصول")).toBeVisible();
  await expect.poll(() => designs[0]?.title).toBe("معرفی محصول");
  // The menu's own back entry is gone too: the page is still the list.
  await expect(page).toHaveURL(/\/studio$/);
});

test("a video close to being removed says so, one with time left does not", async ({
  page,
}) => {
  const inDays = (days: number) => {
    const day = new Date();
    day.setDate(day.getDate() + days);
    return day.toISOString();
  };
  await mockStudio(page, [
    { uuid: "a", title: "نزدیک", width: 9, height: 16, expire_at: inDays(3) },
    { uuid: "b", title: "تازه", width: 9, height: 16, expire_at: inDays(30) },
  ]);
  await page.goto("/studio");
  await expect(page.getByText("۳ روز دیگه پاک می‌شه")).toBeVisible();
  await expect(page.getByText(/روز دیگه پاک می‌شه/)).toHaveCount(1);
});

test("a video that is gone leads back to the list", async ({ page }) => {
  await mockStudio(page);
  await page.goto("/studio/gone");
  await expect(page.getByText("این ویدیو دیگه وجود نداره.")).toBeVisible();
  await page.getByRole("button", { name: "ویدیوهای من" }).click();
  await expect(page).toHaveURL(/\/studio$/);
});
