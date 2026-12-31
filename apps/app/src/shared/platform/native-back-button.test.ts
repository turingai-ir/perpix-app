import { beforeEach, expect, it, vi } from "vite-plus/test";

const mocks = vi.hoisted(() => ({ minimize: vi.fn(), dismiss: vi.fn() }));
vi.mock("@capacitor/app", () => ({ App: { minimizeApp: mocks.minimize } }));
vi.mock("@/shared/hooks/use-back-dismiss", () => ({
  dismissTopOverlay: mocks.dismiss,
}));

import { handleBackButton } from "./native-back-button";

const back = vi.fn();
const dispatchEvent = vi.fn();
let popup: object | null = null;
beforeEach(() => {
  vi.clearAllMocks();
  popup = null;
  vi.stubGlobal("window", { history: { back } });
  vi.stubGlobal("document", {
    querySelector: () => popup,
    activeElement: { dispatchEvent },
  });
  vi.stubGlobal(
    "KeyboardEvent",
    class {
      key: string;
      constructor(_: string, init: { key: string }) {
        this.key = init.key;
      }
    },
  );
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

it("sends Escape to an open popup and stays on the page", () => {
  popup = {};
  mocks.dismiss.mockReturnValue(false);
  handleBackButton(true);
  expect(dispatchEvent).toHaveBeenCalledWith(
    expect.objectContaining({ key: "Escape" }),
  );
  expect(back).not.toHaveBeenCalled();
});

it("leaves a full-screen video before anything else", () => {
  const exitFullscreen = vi.fn();
  vi.stubGlobal("document", { fullscreenElement: {}, exitFullscreen });
  handleBackButton(true);
  expect(exitFullscreen).toHaveBeenCalledOnce();
  expect(mocks.dismiss).not.toHaveBeenCalled();
  expect(back).not.toHaveBeenCalled();
});
