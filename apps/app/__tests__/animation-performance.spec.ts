import {
  conversationMessages,
  expect,
  taskUuid,
  test,
} from "./fixtures/image-conversation";

test.beforeEach(async ({ page, imageConversationApi }, testInfo) => {
  await page.emulateMedia({
    reducedMotion: testInfo.title.includes("appearance")
      ? "reduce"
      : "no-preference",
  });
  imageConversationApi.setTaskMessages(
    conversationMessages({
      prompt: "A cinematic lighthouse",
      status: "IN_PROGRESS",
    }),
  );
  await page.goto(`/generation/image/${taskUuid}`);
  await expect(page.locator("[data-unborn-museum]")).toBeVisible({
    timeout: 15_000,
  });
});

test("pending image animations pause offscreen and resume at the same phase", async ({
  page,
}) => {
  const placeholder = page.locator("[data-unborn-museum]");
  await expect(placeholder).toBeVisible();
  await placeholder.scrollIntoViewIfNeeded();
  await expect(placeholder).toHaveAttribute("data-paused", "false");
  expect(
    await placeholder.evaluate(
      (element) => element.getAnimations({ subtree: true }).length,
    ),
  ).toBeGreaterThan(10);
  await placeholder.evaluate((element) => {
    element.style.transform = "translateY(20000px)";
  });
  await expect(placeholder).toHaveAttribute("data-paused", "true");
  await placeholder.evaluate(async (element) => {
    await Promise.all(
      element
        .getAnimations({ subtree: true })
        .map((animation) => animation.ready),
    );
  });
  const phase = await placeholder.evaluate((element) =>
    element
      .getAnimations({ subtree: true })
      .map((animation) => animation.currentTime),
  );
  await page.waitForTimeout(150);
  expect(
    await placeholder.evaluate((element) =>
      element
        .getAnimations({ subtree: true })
        .map((animation) => animation.currentTime),
    ),
  ).toEqual(phase);
  await placeholder.evaluate((element) => {
    element.style.removeProperty("transform");
  });
  await expect(placeholder).toHaveAttribute("data-paused", "false");
  await expect
    .poll(() =>
      placeholder.evaluate((element) =>
        element
          .getAnimations({ subtree: true })
          .some((animation) => animation.playState === "running"),
      ),
    )
    .toBe(true);
});

test("pending image animations stop while the tab is hidden and resume", async ({
  page,
}) => {
  const placeholder = page.locator("[data-unborn-museum]");
  await placeholder.scrollIntoViewIfNeeded();
  await expect(placeholder).toHaveAttribute("data-paused", "false");
  const setHidden = (hidden: boolean) =>
    page.evaluate((value) => {
      Object.defineProperty(document, "hidden", {
        configurable: true,
        value,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    }, hidden);
  const hasRunningAnimation = () =>
    placeholder.evaluate((element) =>
      element
        .getAnimations({ subtree: true })
        .some((animation) => animation.playState === "running"),
    );
  await expect.poll(hasRunningAnimation).toBe(true);
  await setHidden(true);
  await expect(placeholder).toHaveAttribute("data-paused", "true");
  await expect.poll(hasRunningAnimation).toBe(false);
  await setHidden(false);
  await expect(placeholder).toHaveAttribute("data-paused", "false");
  await expect.poll(hasRunningAnimation).toBe(true);
});

for (const viewport of [
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
]) {
  test(`pending image appearance survives pause and resume at ${viewport.width}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    const placeholder = page.locator("[data-unborn-museum]");
    await placeholder.scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);
    const appearance = await placeholder.screenshot({ animations: "disabled" });
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", {
        configurable: true,
        value: true,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(placeholder).toHaveAttribute("data-paused", "true");
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", {
        configurable: true,
        value: false,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(placeholder).toHaveAttribute("data-paused", "false");
    expect(
      (await placeholder.screenshot({ animations: "disabled" })).equals(
        appearance,
      ),
    ).toBe(true);
    await page.screenshot({
      path: test.info().outputPath(`pending-image-${viewport.width}.png`),
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  });
}
