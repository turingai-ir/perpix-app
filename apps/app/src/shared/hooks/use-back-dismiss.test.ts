import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

import { attachBackDismiss, type BackDismissWindow } from "./use-back-dismiss";

/** A window whose history works as a browser's does: Back moves to the entry before and then says so. */
function createWindow() {
  const entries: unknown[] = [{ idx: 0, key: "home" }];
  let at = 0;
  const listeners = new Set<() => void>();
  const back = () => {
    at -= 1;
    for (const listener of listeners) listener();
  };
  const win: BackDismissWindow = {
    history: {
      get state() {
        return entries[at];
      },
      pushState(state: unknown) {
        entries.splice(at + 1, Infinity, state);
        at += 1;
      },
      // The browser moves later, not inside the call.
      back: () => void setTimeout(back),
    },
    addEventListener: (_type, listener) => listeners.add(listener),
    removeEventListener: (_type, listener) => listeners.delete(listener),
  };
  return { win, back, depth: () => at };
}

/** An overlay as a component has it: closing it also detaches it. */
function openOverlay(win: BackDismissWindow, closes = true) {
  const onClose = vi.fn(() => {
    if (closes) detach();
  });
  const detach = attachBackDismiss(win, onClose);
  return { onClose, detach };
}

describe("attachBackDismiss", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("closes the overlay on Back and stays on the page", () => {
    const { win, back, depth } = createWindow();
    const { onClose } = openOverlay(win);
    expect(depth()).toBe(1);

    back();
    vi.runAllTimers();

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(depth()).toBe(0);
  });

  it("takes its entry away when the overlay is closed by its own button", () => {
    const { win, depth } = createWindow();
    const { onClose, detach } = openOverlay(win);

    detach();
    vi.runAllTimers();

    expect(onClose).not.toHaveBeenCalled();
    expect(depth()).toBe(0);
  });

  it("does not go back when a link was followed from the overlay", () => {
    const { win, depth } = createWindow();
    const { detach } = openOverlay(win);

    win.history.pushState({ idx: 1, key: "settings" }, "");
    detach();
    vi.runAllTimers();

    expect(depth()).toBe(2);
  });

  it("closes nested overlays one at a time", () => {
    const { win, back, depth } = createWindow();
    const below = openOverlay(win);
    const above = openOverlay(win);

    back();
    vi.runAllTimers();
    expect(above.onClose).toHaveBeenCalledTimes(1);
    expect(below.onClose).not.toHaveBeenCalled();
    expect(depth()).toBe(1);

    back();
    vi.runAllTimers();
    expect(below.onClose).toHaveBeenCalledTimes(1);
    expect(depth()).toBe(0);
  });

  it("keeps the entry when one overlay is replaced by another", () => {
    const { win, back, depth } = createWindow();
    const first = openOverlay(win);
    first.detach();
    const second = openOverlay(win);
    vi.runAllTimers();
    expect(second.onClose).not.toHaveBeenCalled();
    expect(depth()).toBe(1);

    back();
    vi.runAllTimers();
    expect(second.onClose).toHaveBeenCalledTimes(1);
    expect(depth()).toBe(0);
  });

  it("does not close an overlay opened while the last one's entry is being taken away", () => {
    const { win, depth } = createWindow();
    openOverlay(win).detach();
    // Runs the settling, which asks the browser to go back, but not the browser's answer.
    vi.runOnlyPendingTimers();
    const next = openOverlay(win);
    vi.runAllTimers();

    expect(next.onClose).not.toHaveBeenCalled();
    expect(depth()).toBe(1);
  });

  it("keeps an overlay that may not be closed, however often Back is pressed", () => {
    const { win, back, depth } = createWindow();
    const { onClose } = openOverlay(win, false);

    for (let press = 1; press <= 3; press += 1) {
      back();
      vi.runAllTimers();
      expect(onClose).toHaveBeenCalledTimes(press);
      expect(depth()).toBe(1);
    }
  });

  it("keeps the router's own history fields on its entry", () => {
    const { win } = createWindow();
    openOverlay(win);
    expect(win.history.state).toMatchObject({ idx: 0, key: "home" });
  });
});
