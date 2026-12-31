import {
  applyPatches,
  enablePatches,
  produceWithPatches,
  type Draft,
  type Patch,
} from "immer";

enablePatches();

/** How many steps can be undone, unless asked otherwise. */
export const HISTORY_LIMIT = 100;

interface Step {
  /** Patches that redo the step, and patches that undo it. */
  forward: Patch[];
  inverse: Patch[];
  /** Edits with the same key in a row become one step: a drag, a held nudge, a slider. */
  key?: string;
}

export interface History<T> {
  present: T;
  past: Step[];
  future: Step[];
}

export const createHistory = <T>(present: T): History<T> => ({
  present,
  past: [],
  future: [],
});

/**
 * `recipe` applied to the present. An edit that changes nothing leaves the history alone; one with the same `key`
 * as the last step is merged into it, so undo takes the whole gesture back at once.
 */
export type Recipe<T> = (draft: Draft<T>) => void;

export const edit = <T>(
  history: History<T>,
  recipe: Recipe<T>,
  key?: string,
  limit = HISTORY_LIMIT,
): History<T> => {
  const [present, forward, inverse] = produceWithPatches(
    history.present,
    recipe,
  );
  if (!forward.length) return history;
  const last = history.past.at(-1);
  const merge = key !== undefined && last?.key === key;
  const past = merge
    ? [
        ...history.past.slice(0, -1),
        {
          key,
          forward: [...last.forward, ...forward],
          inverse: [...inverse, ...last.inverse],
        },
      ]
    : [...history.past, { key, forward, inverse }];
  return {
    present: present as T,
    past: past.slice(-limit),
    future: [],
  };
};

export const undo = <T>(history: History<T>): History<T> => {
  const step = history.past.at(-1);
  if (!step) return history;
  return {
    present: applyPatches(history.present as object, step.inverse) as T,
    // The step now on top was finished before the undo; a new edit does not reopen it.
    past: history.past
      .slice(0, -1)
      .map((older, index, all) =>
        index === all.length - 1 ? { ...older, key: undefined } : older,
      ),
    future: [{ ...step, key: undefined }, ...history.future],
  };
};

export const redo = <T>(history: History<T>): History<T> => {
  const [step, ...future] = history.future;
  if (!step) return history;
  return {
    present: applyPatches(history.present as object, step.forward) as T,
    // A redone step is never merged with the next edit.
    past: [...history.past, { ...step, key: undefined }],
    future,
  };
};
