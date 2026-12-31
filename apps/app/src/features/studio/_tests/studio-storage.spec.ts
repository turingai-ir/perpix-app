import { expect, test, type Page } from "@playwright/test";

import { addIcon } from "./support/editor";
import { mockStudio, type MockDesign } from "./support/mock-studio";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

const LOCAL = "/src/features/studio/storage/local-store.ts";
const A = "aaaaaaaa-4f50-4162-8394-a5b6c7d8e9f0";
const B = "bbbbbbbb-4f50-4162-8394-a5b6c7d8e9f0";
const GONE = "cccccccc-4f50-4162-8394-a5b6c7d8e9f0";
const ENDED = "dddddddd-4f50-4162-8394-a5b6c7d8e9f0";
const DAY = 24 * 3_600_000;

const design = (uuid: string, title: string): MockDesign => ({
  uuid,
  title,
  width: 1080,
  height: 1080,
});

/** Leaves a design's local data as an earlier visit would have; call it on the page `reset` opened, which does not sweep. */
const leave = async (
  page: Page,
  id: string,
  expireAt: number | null = null,
) => {
  await page.evaluate(
    async ([local, designId, ends]) => {
      const { localStore } = await import(/* @vite-ignore */ local as string);
      await localStore.put(designId, "draft", "current", { revision: 1 });
      await localStore.touch(designId, { expireAt: ends });
    },
    [LOCAL, id, expireAt] as const,
  );
};

const localDesigns = (page: Page) =>
  page.evaluate(async (local) => {
    const { localStore } = await import(/* @vite-ignore */ local);
    return ((await localStore.allDesignIds()) as string[]).sort();
  }, LOCAL);

const reset = async (page: Page) => {
  await page.goto("/");
  await page.evaluate(async (local) => {
    const { localStore } = await import(/* @vite-ignore */ local);
    await localStore.purgeAll();
  }, LOCAL);
};

async function seed(page: Page) {
  await reset(page);
  for (const id of [A, B, GONE]) await leave(page, id);
  await leave(page, ENDED, Date.now() - DAY);
}

const listed = [design(A, "یکی"), design(B, "دیگری")];

test.describe("local data and the list", () => {
  test("the sweep removes a design the server no longer lists and one that has ended", async ({
    page,
  }) => {
    await mockStudio(page, listed);
    await seed(page);
    await page.goto("/studio");

    await expect.poll(() => localDesigns(page)).toEqual([A, B]);
  });

  test("a partial list removes only what has ended", async ({ page }) => {
    await mockStudio(page, listed, { hasNext: true });
    await seed(page);
    await page.goto("/studio");

    await expect.poll(() => localDesigns(page)).toEqual([A, B, GONE]);
  });

  test("a design missing from an outdated list, or thought ended, stays while the server has it", async ({
    page,
  }) => {
    await mockStudio(page, [
      ...listed,
      design(GONE, "تازه"),
      design(ENDED, "تمدیدشده"),
    ]);
    // The list as it was before the newest design was made.
    await page.route("**/api/v1/studio/designs?**", (route) =>
      route.fulfill({ json: { items: [], has_next: false } }),
    );
    const asked = new Set<string>();
    page.on("response", (response) => {
      const id = new URL(response.url()).pathname.split("/").at(-1)!;
      if (response.status() === 200 && [A, B, GONE, ENDED].includes(id)) {
        asked.add(id);
      }
    });
    await seed(page);
    await page.goto("/studio");

    await expect.poll(() => asked.size).toBe(4);
    expect(await localDesigns(page)).toEqual([A, B, GONE, ENDED]);
  });

  test("deleting a design takes its local data at once", async ({ page }) => {
    await mockStudio(page, [design(A, "یکی"), design(B, "دیگری")]);
    await reset(page);
    await leave(page, A);
    await leave(page, B);
    await page.goto("/studio");
    await expect(page.getByText("یکی", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "گزینه‌های «یکی»" }).click();
    await page.getByRole("menuitem", { name: "حذف" }).click();
    await page.getByRole("button", { name: "بله، حذف کن" }).click();

    await expect.poll(() => localDesigns(page)).toEqual([B]);
  });

  test("signing out purges the studio's database", async ({ page }) => {
    await mockStudio(page, listed);
    await reset(page);
    await leave(page, A);
    const left = await page.evaluate(async () => {
      const studio = await import(
        /* @vite-ignore */ "/src/features/studio/session.ts"
      );
      await studio.purgeStudioData();
      const { localStore } = await import(
        /* @vite-ignore */ "/src/features/studio/storage/local-store.ts"
      );
      return (await localStore.allKeys()) as string[];
    });
    expect(left).toEqual([]);
  });
});

test("a draft survives a failed save and a reload, and goes once saved", async ({
  page,
}) => {
  const { saved } = await mockStudio(page, [design(A, "پوستر")], { save: 1 });
  await page.goto(`/studio/${A}`);
  await expect(page.getByTestId("design-canvas-area")).toBeVisible();

  await addIcon(page, "heart");
  await expect(page.getByText("ذخیره نشد")).toBeVisible();
  expect(saved).toHaveLength(0);

  await page.reload();
  await expect(page.locator("[data-save-status='saved']")).toBeVisible();
  await expect.poll(() => saved.length).toBeGreaterThan(0);
  expect(saved[0]?.document.objects).toHaveLength(1);
  await expect
    .poll(() =>
      page.evaluate(async (local) => {
        const { localStore } = await import(/* @vite-ignore */ local);
        return localStore.get(
          "aaaaaaaa-4f50-4162-8394-a5b6c7d8e9f0",
          "draft",
          "current",
        );
      }, LOCAL),
    )
    .toBeUndefined();
});
