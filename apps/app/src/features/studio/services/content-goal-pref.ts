import { useCallback, useSyncExternalStore } from "react";

import { getPref, setPref } from "@/shared/lib/app-storage";
import {
  DEFAULT_CONTENT_GOAL,
  isContentGoal,
  type ContentGoal,
} from "../model/content-goal";

const KEY = "studio:content-goal";
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The goal the user chose explicitly (`null` until they answer once). */
export const storedContentGoal = (): ContentGoal | null => {
  const stored = getPref<string | null>(KEY, null);
  return isContentGoal(stored) ? stored : null;
};

/** Active goal for UI ordering, falling back to `DEFAULT_CONTENT_GOAL` until chosen. */
export const effectiveContentGoal = (): ContentGoal =>
  storedContentGoal() ?? DEFAULT_CONTENT_GOAL;

export const rememberContentGoal = (goal: ContentGoal): void => {
  setPref(KEY, goal);
  listeners.forEach((listener) => listener());
};

/** Reactive view of the user's Studio content goal; updates all mounted surfaces immediately. */
export function useContentGoal() {
  const chosen = useSyncExternalStore(
    subscribe,
    storedContentGoal,
    () => null,
  );
  const goal = chosen ?? DEFAULT_CONTENT_GOAL;
  const setGoal = useCallback((next: ContentGoal) => {
    rememberContentGoal(next);
  }, []);
  return { goal, chosen, setGoal };
}
