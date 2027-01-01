import { createStore } from "jotai";
import { describe, expect, it, vi } from "vite-plus/test";

import { appLayoutAtom, closeSidebar } from "./app-layout-state";

describe("closeSidebar", () => {
  it("closes an open sidebar", () => {
    expect(closeSidebar({ isSidebarOpen: true })).toEqual({
      isSidebarOpen: false,
    });
  });

  it("does not wake subscribers when already closed", () => {
    const store = createStore();
    const listener = vi.fn();
    store.sub(appLayoutAtom, listener);

    store.set(appLayoutAtom, closeSidebar);

    expect(listener).not.toHaveBeenCalled();
  });
});
