import { afterEach, describe, expect, it, vi } from "vite-plus/test";

import { supportLink } from "./support-link";

describe("where support is", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is the page of the app while support is on", () => {
    vi.stubEnv("VITE_APP_TELEGRAM_SUPPORT", "https://t.me/example");

    expect(supportLink(true)).toEqual({
      href: "/support",
      label: "pages.support.title",
      inApp: true,
    });
  });

  it("is the link of before while support is off", () => {
    vi.stubEnv("VITE_APP_TELEGRAM_SUPPORT", "https://t.me/example");

    expect(supportLink(false)).toEqual({
      href: "https://t.me/example",
      label: "pages.app.layout.sidebar.user.telegramSupport",
      inApp: false,
    });
  });
});
