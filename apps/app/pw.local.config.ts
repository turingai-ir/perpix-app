import base from "./playwright.config";
import { defineConfig } from "@playwright/test";
export default defineConfig({
  ...base,
  testIgnore: [
    "**/__tests__/history-core.spec.ts",
    "**/__tests__/studio-design-command.spec.ts",
    "**/__tests__/studio-paint-document.spec.ts",
    "**/__tests__/studio-text-layout.spec.ts",
    "**/__tests__/studio-export-plan.spec.ts",
    "**/__tests__/studio-timeline-bands.spec.ts",
  ],
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        launchOptions: {
          executablePath:
            "/home/attila/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome",
        },
      },
    },
  ],
});
