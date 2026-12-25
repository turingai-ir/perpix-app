import { useEffect, useRef } from "react";

import { canSplitAt } from "../model/clip-edits";
import type { DesignObject } from "../objects/registry";
import { isTrimmed, restoreVideo } from "../objects/video/video-model";
import type { Playhead } from "./use-playhead";

interface ClipActionsOptions {
  /** The clip the edit menu is about, as of the last render. */
  selected: DesignObject | undefined;
  target: () => DesignObject | undefined;
  /** How many objects there are; the top layer is the last. */
  count: number;
  layerOf: (id: string) => number;
  playhead: Playhead;
  split: (id: string, time: number, newId: string) => void;
  duplicate: (id: string, newId: string) => void;
  trimBefore: (object: DesignObject, time: number) => void;
  trimAfter: (object: DesignObject, time: number) => void;
  remove: (object: DesignObject) => void;
  moveToLayer: (id: string, layer: number, placed?: DesignObject) => void;
  resize: (object: DesignObject, ripple: boolean) => void;
  select: (id: string) => void;
  /** The keys work only while the timeline is open. */
  enabled: boolean;
}

/** What the timeline can do to the selected clip, and what is possible right now. */
export interface ClipActions {
  /**
   * The clip the tools act on at this moment: the selected one, or else the video under the playhead. Asked when it
   * is needed, because the playhead moves without a render.
   */
  target: () => DesignObject | undefined;
  split: () => void;
  duplicate: () => void;
  /** Cuts off what the clip has before the playhead, or after it. */
  trimBefore: () => void;
  trimAfter: () => void;
  remove: () => void;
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
    target: options.target,
    split: () => {
      const target = options.target();
      if (!target || !canSplitAt(target, playhead.time)) return;
      const id = crypto.randomUUID();
      options.split(target.id, playhead.time, id);
      options.select(id);
    },
    duplicate: () => {
      const target = options.target();
      if (!target) return;
      const id = crypto.randomUUID();
      options.duplicate(target.id, id);
      options.select(id);
    },
    trimBefore: () => {
      const target = options.target();
      if (!target || !canSplitAt(target, playhead.time)) return;
      playhead.pause();
      options.trimBefore(target, playhead.time);
      // A video moves up to where it started, and the picture that was shown with it.
      if (target.kind === "video") playhead.seek(target.start);
    },
    trimAfter: () => {
      const target = options.target();
      if (!target || !canSplitAt(target, playhead.time)) return;
      playhead.pause();
      options.trimAfter(target, playhead.time);
    },
    remove: () => {
      const target = options.target();
      if (target) options.remove(target);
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
