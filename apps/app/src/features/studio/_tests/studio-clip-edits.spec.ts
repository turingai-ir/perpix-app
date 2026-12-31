import { expect, test, type Page } from "@playwright/test";

import { addIcon, openEditTools, openTimeline } from "./support/editor";
import { mockStudio } from "./support/mock-studio";

type Clip = { id: string; start: number; duration: number; offset?: number };

/** Runs one of the clip edits on a document of `objects`, in the page, where the modules load. */
const edit = (page: Page, objects: object[], body: string) =>
  page.evaluate(
    async ([objects, body]) => {
      const edits = await import("/src/features/studio/model/clip-edits.ts");
      const draft = {
        version: 2,
        duration: 10,
        objects: objects.map((object) => ({ animation: {}, ...object })),
      };
      new Function("edits", "draft", body)(edits, draft);
      return draft.objects as Clip[];
    },
    [objects, body] as const,
  );

test.describe("clip edits", () => {
  test.beforeEach(async ({ page }) => page.goto("/"));

  test("a video cut in two goes on from where its first part stopped in the file", async ({
    page,
  }) => {
    const video = { id: "v", kind: "video", start: 2, duration: 6, offset: 1 };
    const [first, second] = await edit(
      page,
      [video],
      `edits.splitObject("v", 5, "w")(draft)`,
    );
    expect(first).toMatchObject({ id: "v", start: 2, duration: 3, offset: 1 });
    expect(second).toMatchObject({ id: "w", start: 5, duration: 3, offset: 4 });
  });

  test("a cut at a clip's very edge does nothing", async ({ page }) => {
    const clip = { id: "a", kind: "text", start: 2, duration: 3 };
    const after = await edit(
      page,
      [clip],
      `edits.splitObject("a", 2, "b")(draft)`,
    );
    expect(after).toHaveLength(1);
  });

  test("a copy goes right after its clip when there is room, above it", async ({
    page,
  }) => {
    const clips = [
      { id: "a", kind: "text", start: 1, duration: 3 },
      { id: "z", kind: "text", start: 0, duration: 1 },
    ];
    const after = await edit(
      page,
      clips,
      `edits.duplicateObject("a", "b")(draft)`,
    );
    expect(after.map(({ id }) => id)).toEqual(["a", "b", "z"]);
    expect(after[1]).toMatchObject({ start: 4, duration: 3 });
  });

  test("a clip moved to another layer keeps the others in order", async ({
    page,
  }) => {
    const clips = ["a", "b", "c"].map((id) => ({
      id,
      kind: "text",
      start: 0,
      duration: 1,
    }));
    const after = await edit(page, clips, `edits.moveToLayer("a", 2)(draft)`);
    expect(after.map(({ id }) => id)).toEqual(["b", "c", "a"]);
  });

  test("a clip moved along the time and to another layer is placed in one step", async ({
    page,
  }) => {
    const clips = ["a", "b"].map((id) => ({
      id,
      kind: "text",
      text: id,
      start: 0,
      duration: 1,
    }));
    const after = await edit(
      page,
      clips,
      `edits.moveToLayer("a", 1, { ...draft.objects[0], start: 2 })(draft)`,
    );
    expect(after.map(({ id, start }) => [id, start])).toEqual([
      ["b", 0],
      ["a", 2],
    ]);
  });
});

test("the selected clip is cut at the playhead with S, and copied from the timeline's bar", async ({
  page,
}) => {
  const { saved } = await mockStudio(page, [
    { uuid: "a", title: "پوستر", width: 1080, height: 1350 },
  ]);
  await page.goto("/studio/a");
  await addIcon(page, "heart");
  await openTimeline(page);
  await expect(page.getByTestId("timeline")).toBeVisible();

  const clips = () =>
    page.getByTestId("timeline").locator("ul.sr-only li").allTextContents();
  await expect.poll(clips).toHaveLength(1);

  // The icon runs from 0 to 3 s; the playhead goes to 1 s on the ruler.
  const pps = Number(
    await page.getByTestId("timeline").getAttribute("data-pixels-per-second"),
  );
  // The ruler's marks are a canvas that takes no press; the ruler itself is the element around it.
  const ruler = page
    .getByTestId("timeline")
    .locator("canvas")
    .first()
    .locator("xpath=..");
  await ruler.click({ position: { x: 14 + pps, y: 14 } });
  await expect(page.getByRole("status", { name: "زمان" })).toContainText(
    "۰:۰۱.۰",
  );
  await page.keyboard.press("s");
  await expect.poll(clips).toHaveLength(2);

  await openEditTools(page);
  await page.getByRole("button", { name: /^کپی/ }).click();
  await expect.poll(clips).toHaveLength(3);
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  const document = saved.at(-1)?.document as { objects: Clip[] };
  expect(
    document.objects.map(({ start, duration }) => [start, duration]),
  ).toEqual([
    [0, 1],
    [1, 2],
    // The copy goes right after its clip, as there is room before the end.
    [3, 2],
  ]);
});
