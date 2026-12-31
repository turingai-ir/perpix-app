import { commandsRecipe, type DesignCommand } from "../model/design-command";
import { duplicateObject, moveToLayer, splitObject } from "../model/clip-edits";
import { followVideos } from "../model/caption-link";
import { removeClosingGap, trimAfter, trimBefore } from "../model/gap-edits";
import { applySkips } from "../model/pauses";
import { placeRippled } from "../model/ripple";
import type { Background } from "../model/background";
import type { CanvasSize } from "../objects/base";
import { useEffect, useState } from "react";
import { createStore, useAtomValue } from "jotai";

import { atomWithHistory } from "@/shared/lib/history";
import type { Design } from "../model/design";
import {
  addObject,
  parseDocument,
  setBackground,
  replaceObject,
  setDuration,
  swapObject,
  type DesignDocument,
} from "../model/document";
import type { DesignObject } from "../objects/registry";
import type { VideoObject } from "../objects/video/video-model";
import { localStore } from "../storage/local-store";
import { useDesignAutosave } from "./use-design-autosave";

/** One design's document with its history, in a store of its own so nothing leaks between designs. */
const createDocumentStore = (design: Design, restored?: DesignDocument) => {
  const history = atomWithHistory<DesignDocument>(
    restored ?? parseDocument(design.document, design.schema_version),
  );
  return { store: createStore(), history };
};

/**
 * The document of a design while it is edited: its objects, the ways to change them, undo and redo, and the
 * state of saving. Every edit is a step in the history; whatever the document becomes is handed to the
 * autosave, which sends it to the server once the user pauses.
 */
export function useDesignDocument(design: Design, restored?: DesignDocument) {
  const [{ store, history }] = useState(() =>
    createDocumentStore(design, restored),
  );
  const { change, status, retry } = useDesignAutosave({
    uuid: design.uuid,
    revision: design.revision,
  });

  // The document as loaded is already saved: only what follows is sent. Listening to the store, and not to a
  // render, sends each change once however often React renders.
  useEffect(
    () =>
      store.sub(history.presentAtom, () =>
        change(store.get(history.presentAtom)),
      ),
    [store, history, change],
  );

  // A document restored from the device was never saved, so it is sent as if it had just been changed.
  useEffect(() => {
    if (restored) change(restored);
    // Once, when the editor opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The design was opened on this device: noted so its end is known when the list is not, and its local copies can be swept.
  const { uuid, expire_at: expireAt } = design;
  useEffect(() => {
    localStore
      .touch(uuid, { expireAt: expireAt ? Date.parse(expireAt) : undefined })
      .catch(() => undefined);
  }, [uuid, expireAt]);

  const document = useAtomValue(history.presentAtom, { store });
  const canUndo = useAtomValue(history.canUndoAtom, { store });
  const canRedo = useAtomValue(history.canRedoAtom, { store });
  // Edits are applied to the store's latest history, so edits made in the same tick build on one another.
  const apply = (recipe: (draft: DesignDocument) => void, key?: string) =>
    store.set(
      history.applyAtom,
      (draft) => {
        recipe(draft);
        followVideos(draft);
      },
      key,
    );

  return {
    document,
    status,
    retry,
    canUndo,
    canRedo,
    /** Any edit of the document, as one step. */
    edit: (recipe: (draft: DesignDocument) => void) => apply(recipe),
    undo: () => store.set(history.undoAtom),
    redo: () => store.set(history.redoAtom),
    add: (object: DesignObject) => apply(addObject(object)),
    /** With a `key`, a run of replaces (a held nudge) is undone as one step. */
    replace: (object: DesignObject, key?: string) =>
      apply(replaceObject(object), key),
    swap: (oldId: string, object: DesignObject) =>
      apply(swapObject(oldId, object)),
    remove: (id: string) => apply(removeClosingGap(id)),
    trimBefore: (object: DesignObject, time: number) =>
      apply(trimBefore(object, time)),
    trimAfter: (object: DesignObject, time: number) =>
      apply(trimAfter(object, time)),
    resize: (object: DesignObject, ripple: boolean) =>
      apply(placeRippled(object, ripple)),
    /** The video with other parts left out of it (its pauses), and what is over and after it moved along. */
    /** With a `key`, several videos changed one after another are undone as one step. */
    skip: (video: VideoObject, key?: string) => apply(applySkips(video), key),
    changeDuration: (duration: number) => apply(setDuration(duration)),
    /** With a `key`, a run of changes (a colour being dragged in a picker) is undone as one step. */
    changeBackground: (background: Background, key?: string) =>
      apply(setBackground(background), key),
    split: (id: string, time: number, newId: string) =>
      apply(splitObject(id, time, newId)),
    duplicate: (id: string, newId: string) => apply(duplicateObject(id, newId)),
    moveToLayer: (id: string, layer: number, placed?: DesignObject) =>
      apply(moveToLayer(id, layer, placed)),
    /** An assistant's commands, as one step: one undo takes back all of them. */
    runCommands: (commands: readonly DesignCommand[], canvas: CanvasSize) =>
      apply(commandsRecipe(commands, canvas)),
  };
}
