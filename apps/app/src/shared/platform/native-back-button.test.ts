import { beforeEach, expect, it, vi } from "vite-plus/test";

const mocks = vi.hoisted(() => ({ minimize: vi.fn(), dismiss: vi.fn() }));
vi.mock("@capacitor/app", () => ({ App: { minimizeApp: mocks.minimize } }));
vi.mock("@/shared/hooks/use-back-dismiss", () => ({
  dismissTopOverlay: mocks.dismiss,
}));

import { handleBackButton } from "./native-back-button";

const back = vi.fn();
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("window", { history: { back } });
});

it("closes an open panel before anything else", () => {
  mocks.dismiss.mockReturnValue(true);
  handleBackButton(true);
  expect(back).not.toHaveBeenCalled();
  expect(mocks.minimize).not.toHaveBeenCalled();
});

it("goes a page back, and leaves the app from the first page", () => {
  mocks.dismiss.mockReturnValue(false);
  handleBackButton(true);
  expect(back).toHaveBeenCalledOnce();
  handleBackButton(false);
  expect(mocks.minimize).toHaveBeenCalledOnce();
});
