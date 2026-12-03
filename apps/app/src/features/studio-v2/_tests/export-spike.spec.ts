import { expect, test } from "@playwright/test";

import { mockStudio } from "./support/mock-studio";

// The spike is measured on real phones by a person; this only checks that its experiments run and report.
test.skip(
  ({ browserName }) => browserName !== "chromium",
  "WebCodecs in Chromium",
);

test("the spike page is there in dev and lists its experiments", async ({
  page,
}) => {
  await mockStudio(page, []);
  await page.goto("/studio-v2/_spike");
  await expect(
    page.getByRole("heading", { name: "آزمایش خروجی روی دستگاه" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "اجرا", exact: true }),
  ).toHaveCount(8);
});

test("the experiments that need no person run and report numbers", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.goto("/");
  const result = await page.evaluate(async () => {
    const { probeSupport, bestJob } =
      await import("/src/features/studio-v2/export/spike/support.ts");
    const { measureConcurrency } =
      await import("/src/features/studio-v2/export/spike/concurrency.ts");
    const { descriptionAcrossWorkers, descriptionAcrossSessions } =
      await import("/src/features/studio-v2/export/spike/description.ts");
    const { measureOpfs, measureIndexedDb } =
      await import("/src/features/studio-v2/export/spike/storage.ts");
    return {
      support: (await probeSupport()).length,
      job: await bestJob("1080p30", 60),
      concurrency: await measureConcurrency(),
      workers: await descriptionAcrossWorkers(),
      sessions: await descriptionAcrossSessions(),
      opfs: await measureOpfs(),
      indexedDb: await measureIndexedDb(),
    };
  });

  expect(result.support).toBeGreaterThan(0);
  expect(result.job).not.toBeNull();
  expect(result.concurrency).toHaveLength(3);
  expect(result.workers).toMatchObject({ played: true });
  expect(result.sessions).toMatchObject({ played: true });
  expect(result.opfs).toMatchObject({ played: true });
  expect(result.indexedDb).toMatchObject({ intact: true });
});
