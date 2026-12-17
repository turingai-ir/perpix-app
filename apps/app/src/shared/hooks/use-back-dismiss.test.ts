import { describe, expect, it, vi } from "vite-plus/test";

import { attachBackDismiss, type BackDismissWindow } from "./use-back-dismiss";

function createMockWindow(): BackDismissWindow & {
  dispatchPopState: () => void;
  backSpy: ReturnType<typeof vi.fn>;
} {
  let state: unknown = { usr: "home" };
  const listeners = new Set<() => void>();
  const backSpy = vi.fn();

  return {
    history: {
      get state() {
        return state;
      },
      pushState(nextState: unknown) {
        state = nextState;
      },
      back: backSpy,
    },
    addEventListener(_type, listener) {
      listeners.add(listener);
    },
    removeEventListener(_type, listener) {
      listeners.delete(listener);
    },
    dispatchPopState() {
      for (const listener of listeners) listener();
    },
    backSpy,
  };
}

describe("attachBackDismiss", () => {
  it("calls onClose on popstate without calling history.back()", () => {
    const win = createMockWindow();
    const onClose = vi.fn();

    const detach = attachBackDismiss(win, onClose);
    win.dispatchPopState();
    detach();

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(win.backSpy).not.toHaveBeenCalled();
  });

  it("calls history.back() on UI close when no forward navigation happened", () => {
    const win = createMockWindow();
    const onClose = vi.fn();

    const detach = attachBackDismiss(win, onClose);
    detach();

    expect(onClose).not.toHaveBeenCalled();
    expect(win.backSpy).toHaveBeenCalledTimes(1);
  });

  it("does not call history.back() if a forward route navigation replaced history.state", () => {
    const win = createMockWindow();
    const onClose = vi.fn();

    const detach = attachBackDismiss(win, onClose);
    // Simulate clicking a React Router link (e.g. /profile/settings) before the sidebar closes.
    win.history.pushState({ usr: null, key: "settings", idx: 2 }, "", "/profile/settings");
    detach();

    expect(win.backSpy).not.toHaveBeenCalled();
  });
});
