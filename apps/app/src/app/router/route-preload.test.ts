import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";

const loaded = vi.hoisted(() => ({
  studio: vi.fn(),
  editor: vi.fn(),
  modals: vi.fn(async () => undefined),
}));

vi.mock("#edition/preload", () => ({
  editionPreloads: { routes: {}, idle: [] },
}));
vi.mock("#sales", () => ({
  loadPricingDialog: loaded.modals,
  loadWalletChargeFlow: loaded.modals,
}));
vi.mock("@/pages/studio/page", () => {
  loaded.studio();
  return {};
});
vi.mock("@/pages/profile/page", () => ({}));
vi.mock("@/pages/studio/design/page", () => {
  loaded.editor();
  return {};
});

const idle = async (coarsePointer: boolean) => {
  vi.stubGlobal("window", {
    matchMedia: () => ({ matches: coarsePointer }),
    requestIdleCallback: (run: () => void) => run(),
  });
  const { scheduleIdleRoutePreload } = await import("./route-preload");
  scheduleIdleRoutePreload();
  await vi.advanceTimersByTimeAsync(10_000);
  await vi.dynamicImportSettled();
};

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.useFakeTimers();
  vi.stubEnv("DEV", false);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

test("a phone does not download the studio or dialogs ahead of time", async () => {
  await idle(true);

  expect(loaded.studio).not.toHaveBeenCalled();
  expect(loaded.editor).not.toHaveBeenCalled();
  expect(loaded.modals).not.toHaveBeenCalled();
}, 30_000);

test("a computer warms the studio, editor and dialogs on idle", async () => {
  await idle(false);

  expect(loaded.studio).toHaveBeenCalled();
  expect(loaded.editor).toHaveBeenCalled();
  expect(loaded.modals).toHaveBeenCalled();
});
