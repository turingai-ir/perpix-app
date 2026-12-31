import { atom } from "jotai";

import {
  HISTORY_LIMIT,
  createHistory,
  edit,
  redo,
  undo,
  type Recipe,
} from "./history-core";

/**
 * A document with undo and redo, as Jotai atoms. The history itself is the pure core in `history-core.ts`; this
 * is only the adapter. The atoms are split by what a consumer needs: a view that only shows the document is
 * given `presentAtom`, and only what changes it is given the write atoms.
 *
 * Create it once per document and read it from a store of its own (`createStore`), so one document's history
 * never leaks into another.
 */
export function atomWithHistory<T>(
  initial: T,
  { limit = HISTORY_LIMIT }: { limit?: number } = {},
) {
  const historyAtom = atom(createHistory(initial));
  return {
    presentAtom: atom((get) => get(historyAtom).present),
    canUndoAtom: atom((get) => get(historyAtom).past.length > 0),
    canRedoAtom: atom((get) => get(historyAtom).future.length > 0),
    /** With a `key`, a run of edits with that key is one step to undo. */
    applyAtom: atom(null, (get, set, recipe: Recipe<T>, key?: string) => {
      set(historyAtom, edit(get(historyAtom), recipe, key, limit));
    }),
    undoAtom: atom(null, (get, set) => {
      set(historyAtom, undo(get(historyAtom)));
    }),
    redoAtom: atom(null, (get, set) => {
      set(historyAtom, redo(get(historyAtom)));
    }),
  };
}
