import { afterEach, expect, it, vi } from "vite-plus/test";

vi.mock("@/shared/i18n", () => ({ i18n: { t: (key: string) => key } }));

import { getAppStore, isStoreBuild } from "./app-store";

afterEach(() => vi.unstubAllEnvs());

it.each(["bazaar", "myket"])("is a store build for %s", (store) => {
  vi.stubEnv("VITE_APP_STORE", store);
  expect(getAppStore()).toBe(store);
  expect(isStoreBuild()).toBe(true);
});

it.each(["", "direct", "Bazaar"])("is not a store build for %j", (store) => {
  vi.stubEnv("VITE_APP_STORE", store);
  expect(isStoreBuild()).toBe(false);
});
