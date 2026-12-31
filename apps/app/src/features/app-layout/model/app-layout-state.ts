import { atom } from "jotai";

interface AppLayoutState {
  /** The phone and tablet menu. On a wide screen the sidebar is always there. */
  isSidebarOpen: boolean;
}

export const appLayoutAtom = atom<AppLayoutState>({
  isSidebarOpen: false,
});

export default appLayoutAtom;
