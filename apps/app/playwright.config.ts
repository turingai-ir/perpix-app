import { execFileSync } from "node:child_process";

import { defineConfig, devices } from "@playwright/test";

const pnpmCommand = process.platform === "win32" ? "pnpm.cmd" : "pnpm";

// The dev server's Paraglide plugin writes `src/paraglide` as `virtual:` modules that only Vite can serve.
// Specs import app code in Node before any setup runs, so the messages are compiled to plain files here.
// Every worker loads this file again; only the main process compiles, so workers never race on the output.
if (!process.env.TEST_WORKER_INDEX) {
  execFileSync(pnpmCommand, ["exec", "perpix-i18n", "compile"], {
    stdio: "ignore",
  });
}

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: ".",
  testMatch: ["__tests__/**/*.spec.ts", "src/**/_tests/**/*.spec.ts"],
  // Unit specs run by Vitest share the `.spec.ts` suffix and break Playwright's collection.
  testIgnore: [
    ".kilo/**",
    "__tests__/history-core.spec.ts",
    "__tests__/studio-v2-design-command.spec.ts",
    "__tests__/studio-v2-export-plan.spec.ts",
    "__tests__/studio-v2-paint-document.spec.ts",
    "__tests__/studio-v2-text-layout.spec.ts",
    "__tests__/studio-v2-timeline-bands.spec.ts",
  ],
  /* The mocked image-composer harness is not safe across concurrent contexts. */
  fullyParallel: false,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Keep interaction tests stable across local and CI runs. */
  workers: 1,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: "html",
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    baseURL: "http://localhost:5173",
    serviceWorkers: "block",

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: "on-first-retry",
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },

    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  webServer: {
    command: `${pnpmCommand} dev -- --host localhost --port 5173 --strictPort`,
    url: "http://localhost:5173",
    reuseExistingServer: !process.env.CI,
  },
});
