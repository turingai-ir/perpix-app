import { useEffect, useRef } from "react";

import { canSplitAt } from "../model/clip-edits";
import type { DesignObject } from "../objects/registry";
import { isTrimmed, restoreVideo } from "../objects/video/video-model";
import type { Playhead } from "./use-playhead";

interface ClipActionsOptions {
  selected: DesignObject | undefined;
  /** How many objects there are; the top layer is the last. */
  count: number;
  layerOf: (id: string) => number;
  playhead: Playhead;
  split: (id: string, time: number, newId: string) => void;
  duplicate: (id: string, newId: string) => void;
  moveToLayer: (id: string, layer: number, placed?: DesignObject) => void;
  resize: (object: DesignObject, ripple: boolean) => void;
  select: (id: string) => void;
  /** The keys work only while the timeline is open. */
  enabled: boolean;
}

/** What the timeline can do to the selected clip, and what is possible right now. */
export interface ClipActions {
  /** The selected clip, which the toolbar checks against the playhead to offer a cut. */
  selected: DesignObject | undefined;
  split: () => void;
  duplicate: () => void;
  /** Gives a cut or trimmed video back its whole length; null when the selected clip is not one. */
  restore: (() => void) | null;
  canRaise: boolean;
  canLower: boolean;
  raise: () => void;
  lower: () => void;
  /** Moves `id` to `layer` (0 is the bottom), as dragging a clip to another row does. */
  moveTo: (id: string, layer: number, placed?: DesignObject) => void;
  /** A clip resized from the timeline; with `ripple` the clips after it move along. */
  resize: (object: DesignObject, ripple: boolean) => void;
}

const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  !!target.closest("input, textarea, select, [contenteditable='true']");

/**
 * The timeline's editing: cutting the selected clip at the playhead, copying it and changing its layer. Space
 * plays and pauses, S cuts, and Ctrl/Cmd+D copies, as in other video editors.
 */
export function useClipActions(options: ClipActionsOptions): ClipActions {
  const { selected, count, layerOf, playhead } = options;
  const layer = selected ? layerOf(selected.id) : -1;

  const actions: ClipActions = {
    selected,
    split: () => {
      if (!selected || !canSplitAt(selected, playhead.time)) return;
      const id = crypto.randomUUID();
      options.split(selected.id, playhead.time, id);
      options.select(id);
    },
    duplicate: () => {
      if (!selected) return;
      const id = crypto.randomUUID();
      options.duplicate(selected.id, id);
      options.select(id);
    },
    restore:
      selected?.kind === "video" && isTrimmed(selected)
        ? () => options.resize(restoreVideo(selected), false)
        : null,
    canRaise: layer >= 0 && layer < count - 1,
    canLower: layer > 0,
    raise: () => selected && options.moveToLayer(selected.id, layer + 1),
    lower: () => selected && options.moveToLayer(selected.id, layer - 1),
    moveTo: options.moveToLayer,
    resize: options.resize,
  };

  const latest = useRef({ actions, enabled: options.enabled });
  useEffect(() => {
    latest.current = { actions, enabled: options.enabled };
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!latest.current.enabled || typing(event.target) || event.altKey)
        return;
      const key = event.key.toLowerCase();
      const command = event.ctrlKey || event.metaKey;
      if (key === " " && !command) {
        event.preventDefault();
        playhead.toggle();
      } else if (key === "s" && !command && !event.shiftKey) {
        latest.current.actions.split();
      } else if (key === "d" && command) {
        event.preventDefault();
        latest.current.actions.duplicate();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [playhead]);

  return actions;
}
