import { atom } from "jotai";

interface AppLayoutState {
  /** The phone and tablet menu. On a wide screen the sidebar is always there. */
  isSidebarOpen: boolean;
}

export const appLayoutAtom = atom<AppLayoutState>({
  isSidebarOpen: false,
});

/** Hands back the same state when already closed, so that no subscriber renders again. */
export const closeSidebar = (state: AppLayoutState): AppLayoutState =>
  state.isSidebarOpen ? { ...state, isSidebarOpen: false } : state;

export default appLayoutAtom;
