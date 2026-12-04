import { useCallback } from "react";
import { useSetAtom } from "jotai";

import { appLayoutAtom } from "../model/app-layout-state";

/** Closes the sidebar, for code outside the layout that needs to (such as on navigation on a small screen). */
export function useCloseSidebar() {
  const setAppLayoutState = useSetAtom(appLayoutAtom);
  return useCallback(
    () => setAppLayoutState((state) => ({ ...state, isSidebarOpen: false })),
    [setAppLayoutState],
  );
}
