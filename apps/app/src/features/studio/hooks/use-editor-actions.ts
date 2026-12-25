import { useCallback, type Dispatch, type SetStateAction } from "react";

import { captionsOfVideo, isLinked } from "../model/caption-link";
import type { Design } from "../model/design";
import { resolveDockContext } from "../model/dock-context";
import {
  DEFAULT_CLIP,
  MAX_DURATION,
  endOf,
  isVisibleAt,
  roundTime,
  timingAt,
  type Timing,
} from "../model/timeline";
import { clipTimeOf } from "../model/skips";
import { editedWords } from "../objects/caption/caption-edits";
import type { CaptionObject } from "../objects/caption/caption-model";
import {
  editPageWords,
  type EmojiPicks,
} from "../objects/caption/caption-words";
import { editHeard } from "../objects/caption/audible-words";
import { withTiming, type DesignObject } from "../objects/registry";
import { createTextObject, heightFor } from "../objects/text/text-model";
import { mediaTimeAt, type VideoObject } from "../objects/video/video-model";
import type { CaptionPageTarget } from "../components/design-canvas";
import { useClipActions } from "./use-clip-actions";
import { useDeleteKey } from "./use-delete-key";
import type { useDesignDocument } from "./use-design-document";
import type { Playhead } from "./use-playhead";

interface UseEditorActionsOptions {
  design: Design;
  editing: ReturnType<typeof useDesignDocument>;
  playhead: Playhead;
  selectedId: string | null;
  setSelectedId: Dispatch<SetStateAction<string | null>>;
  editingTextId: string | null;
  setEditingTextId: Dispatch<SetStateAction<string | null>>;
  setEditingCaptionPage: Dispatch<SetStateAction<CaptionPageTarget | null>>;
  setAddTiming: Dispatch<SetStateAction<Timing>>;
  setAdding: Dispatch<SetStateAction<string | null>>;
  timelineOpen: boolean;
  setTimelineOpen: Dispatch<SetStateAction<boolean>>;
}

/**
 * Encapsulates studio document/object mutations, timeline selection, inline text/caption
 * commit handlers, and keyboard clip actions, keeping `DesignEditor` focused on layout.
 */
export function useEditorActions({
  design,
  editing,
  playhead,
  selectedId,
  setSelectedId,
  editingTextId,
  setEditingTextId,
  setEditingCaptionPage,
  setAddTiming,
  setAdding,
  timelineOpen,
  setTimelineOpen,
}: UseEditorActionsOptions) {
  const { document, replace } = editing;

  const uncaptionedVideos = document.objects.filter(
    (object): object is VideoObject =>
      object.kind === "video" &&
      object.hasAudio &&
      captionsOfVideo(document.objects, object.id).length === 0,
  );
  const uncaptionedVideo =
    uncaptionedVideos.find((video) => video.id === selectedId) ??
    uncaptionedVideos.find((video) =>
      isVisibleAt(video, playhead.time, document.duration),
    ) ??
    uncaptionedVideos[0];

  const clips = document.objects.filter((object) => !isLinked(object));
  const selected = document.objects.find((object) => object.id === selectedId);
  const activeContext = resolveDockContext(
    document.objects,
    selectedId,
    playhead.time,
    document.duration,
  );
  const targetObject = activeContext.targetObject;

  const create = (object: DesignObject) => {
    editing.add(object);
    // Captions are styled in their own panel: a frame around the video would only hide them.
    if (!isLinked(object)) setSelectedId(object.id);
    if (object.kind === "video") playhead.seek(object.start);
  };

  const swap = (oldId: string, next: DesignObject) => {
    editing.swap(oldId, next);
    setSelectedId((isLinked(next) && next.videoId) || next.id);
  };

  const selectFromTimeline = (id: string) => {
    setSelectedId(id);
    const object = document.objects.find((candidate) => candidate.id === id);
    if (object && !isVisibleAt(object, playhead.time, document.duration)) {
      playhead.seek(object.start);
    }
  };

  const toggleTimeline = () => {
    playhead.pause();
    setTimelineOpen(!timelineOpen);
  };

  const nudgeTarget = (timing: Timing) => {
    if (!targetObject) return;
    const next = withTiming(targetObject, timing);
    replace(next, `nudge:${targetObject.id}`);
    if (!isVisibleAt(next, playhead.time, document.duration)) {
      playhead.seek(timing.start);
    }
  };

  /** Leaves other parts out of a video; the playhead stays on the moment of the video it was on. */
  const skipParts = (next: VideoObject, key?: string) => {
    playhead.pause();
    const before = document.objects.find((object) => object.id === next.id);
    editing.skip(next, key);
    if (before?.kind !== "video") return;
    const { time } = playhead;
    if (time <= before.start || time >= endOf(before)) return;
    playhead.seek(
      Math.min(endOf(next), clipTimeOf(next, mediaTimeAt(before, time))),
    );
  };

  const removeTarget = (target: DesignObject | undefined = selected) => {
    if (!target) return;
    editing.remove(target.id);
    if (selectedId === target.id) setSelectedId(null);
  };

  useDeleteKey(() => removeTarget(selected));

  /** What the timeline's tools act on now; never a clip that is neither selected nor under the playhead. */
  const targetNow = () => {
    const { targetObject: target, selected: picked } = resolveDockContext(
      document.objects,
      selectedId,
      playhead.time,
      document.duration,
    );
    if (!target) return undefined;
    const shown = isVisibleAt(target, playhead.time, document.duration);
    return picked || shown ? target : undefined;
  };

  const clipActions = useClipActions({
    selected: targetObject ?? undefined,
    target: targetNow,
    count: document.objects.length,
    layerOf: (id) => document.objects.findIndex((object) => object.id === id),
    playhead,
    split: editing.split,
    duplicate: editing.duplicate,
    trimBefore: editing.trimBefore,
    trimAfter: editing.trimAfter,
    remove: removeTarget,
    moveToLayer: editing.moveToLayer,
    resize: editing.resize,
    select: setSelectedId,
    enabled: timelineOpen,
  });

  const openAddPanel = (kind: string) => {
    // What is added starts where the design stands, and nothing should sound under the panel.
    playhead.pause();
    if (kind === "text") {
      const created = createTextObject(
        "",
        design,
        timingAt(playhead.time, document.duration),
      );
      create(created);
      setEditingTextId(created.id);
      return;
    }
    if (kind === "video") {
      const videos = document.objects.filter(
        (object): object is VideoObject => object.kind === "video",
      );
      if (videos.length > 0) {
        const lastEnd = roundTime(Math.max(...videos.map(endOf)));
        setAddTiming(
          lastEnd < MAX_DURATION - 0.5
            ? { start: lastEnd, duration: DEFAULT_CLIP }
            : timingAt(playhead.time, document.duration),
        );
        setAdding(kind);
        return;
      }
    }
    setAddTiming(timingAt(playhead.time, document.duration));
    setAdding(kind);
  };

  const commitText = (id: string, text: string) => {
    setEditingTextId(null);
    const current = document.objects.find(
      (object) => object.id === id && object.kind === "text",
    );
    if (!current || current.kind !== "text") return;
    if (text.trim().length === 0) {
      if (current.text.trim().length === 0) removeTarget(current);
      return;
    }
    replace({
      ...current,
      text,
      height: heightFor(
        text,
        current.fontSize,
        current.width,
        current.weight,
        current.fontFamily,
      ),
    });
  };

  const cancelEditText = () => {
    if (!editingTextId) return;
    const current = document.objects.find(
      (object) => object.id === editingTextId && object.kind === "text",
    );
    setEditingTextId(null);
    if (current?.kind === "text" && current.text.trim().length === 0) {
      removeTarget(current);
    }
  };

  const commitCaptionPage = (
    captionId: string,
    startIndex: number,
    count: number,
    text: string,
    emojis: EmojiPicks,
  ) => {
    setEditingCaptionPage(null);
    const trimmed = text.trim();
    if (!trimmed) return;
    const caption = document.objects.find(
      (object): object is CaptionObject =>
        object.kind === "caption" && object.id === captionId,
    );
    if (!caption) return;
    const words = editHeard(caption.words, caption.skips, (heard) =>
      editPageWords(heard, startIndex, count, trimmed, emojis),
    );
    replace({ ...caption, ...editedWords(caption, words) });
  };

  const handleEditText = useCallback(
    (id: string) => {
      playhead.pause();
      setEditingCaptionPage(null);
      setSelectedId(id);
      setEditingTextId(id);
    },
    [playhead, setEditingCaptionPage, setEditingTextId, setSelectedId],
  );

  return {
    uncaptionedVideos,
    uncaptionedVideo,
    clips,
    selected,
    targetObject,
    create,
    swap,
    selectFromTimeline,
    toggleTimeline,
    nudgeTarget,
    removeTarget,
    skipParts,
    clipActions,
    openAddPanel,
    commitText,
    cancelEditText,
    commitCaptionPage,
    handleEditText,
  };
}
