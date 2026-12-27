import {
  conversationMessages,
  expect,
  taskUuid,
  test,
} from "./fixtures/image-conversation";

const viewports = [
  { width: 320, height: 740 },
  { width: 375, height: 812 },
  { width: 812, height: 375 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
];
const specs = [
  { ratio: "1:1", resolution: "1024px" },
  { ratio: "16:9", resolution: undefined },
  { ratio: "9:16", resolution: "4096 × 2048 pixels" },
];

for (const viewport of viewports) {
  for (const spec of specs) {
    test(`result specs fit ${viewport.width}x${viewport.height}, ${spec.ratio}, ${spec.resolution ?? "no resolution"}`, async ({
      imageConversationApi,
      page,
    }, testInfo) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      const messages = conversationMessages({
        aspectRatio: spec.ratio,
        prompt: "A cinematic lighthouse above a stormy sea",
      });
      for (const message of messages) {
        message.ai_model_config.resolution = spec.resolution;
      }
      imageConversationApi.setTaskMessages(messages);
      await page.goto(`/generation/image/${taskUuid}`);
      const result = page
        .locator("article")
        .filter({ hasText: "تصویر آماده است" });
      const header = result.locator("header");
      await expect(header).toContainText(spec.ratio);
      if (spec.resolution) await expect(header).toContainText(spec.resolution);
      const isContained = await header.evaluate((element) => {
        const box = element.getBoundingClientRect();
        return [...element.children].every((node) => {
          const rect = node.getBoundingClientRect();
          return (
            rect.left >= box.left - 1 &&
            rect.right <= box.right + 1 &&
            node.scrollWidth <= node.clientWidth + 1
          );
        });
      });
      expect(isContained).toBe(true);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow).toBe(false);
      await expect(
        result.getByRole("button", { name: "استفاده به‌عنوان مرجع" }),
      ).toBeVisible();
      expect(imageConversationApi.generateRequests).toEqual([]);
      await header.evaluate((element) => {
        element.scrollIntoView({ block: "center", behavior: "instant" });
      });
      const screenshotPath = testInfo.outputPath("result-header.png");
      await header.screenshot({
        animations: "disabled",
        path: screenshotPath,
      });
      await testInfo.attach("result-header", {
        path: screenshotPath,
        contentType: "image/png",
      });
    });
  }
}
