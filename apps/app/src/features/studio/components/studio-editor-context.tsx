import { createContext, use } from "react";

import type { Playhead } from "../hooks/use-playhead";
import type { Background } from "../model/background";
import type { DesignDocument } from "../model/document";
import type { CanvasSize } from "../objects/base";
import type { CaptionObject } from "../objects/caption/caption-model";
import type { EmojiPicks } from "../objects/caption/caption-words";
import type { IconObject } from "../objects/icon/icon-model";
import type { DesignObject } from "../objects/registry";
import type { VideoObject } from "../objects/video/video-model";

export interface CaptionPageTarget {
  captionId: string;
  startIndex: number;
  count: number;
  text: string;
  box: { x: number; y: number; width: number; height: number };
  fontSize: number;
}

export interface StudioEditorState {
  objects: DesignDocument["objects"];
  background: Background;
  duration: number;
  selectedId: string | null;
  /** The video that may be dragged, if the user turned its move button on. */
  movingId: string | null;
  editingTextId: string | null;
  editingCaptionPage: CaptionPageTarget | null;
}

export interface StudioEditorActions {
  select: (id: string | null) => void;
  replace: (object: DesignObject, key?: string) => void;
  swap: (oldId: string, object: DesignObject) => void;
  /** Leaves other parts out of a video (its pauses, or words cut from its text). */
  skipParts: (video: VideoObject, key?: string) => void;
  undo: () => void;
  addVideo: () => void;
  autoCaption: (video: VideoObject) => void;
  styleCaption: (caption: CaptionObject) => void;
  editCaption: (caption: CaptionObject) => void;
  styleText: (object: { id: string }) => void;
  colorIcon: (icon: IconObject) => void;
  deleteObject: (object: DesignObject) => void;
  editText: (id: string) => void;
  commitText: (id: string, text: string) => void;
  cancelEditText: () => void;
  editCaptionPage: (hit: CaptionPageTarget) => void;
  commitCaptionPage: (
    captionId: string,
    startIndex: number,
    count: number,
    text: string,
    emojis: EmojiPicks,
  ) => void;
  cancelEditCaptionPage: () => void;
  openAdd: () => void;
  openAddKind: (kind: string) => void;
  openEdit: () => void;
  splitActive: () => void;
}

export interface StudioEditorMeta {
  /** The design on the canvas: its videos' files are kept with it. */
  designId: string;
  canvas: CanvasSize;
  playhead: Playhead;
}

export interface StudioEditorContextValue {
  state: StudioEditorState;
  actions: StudioEditorActions;
  meta: StudioEditorMeta;
}

export const StudioEditorContext =
  createContext<StudioEditorContextValue | null>(null);

/** Reads the active studio editor context via React 19 `use()`. */
export function useStudioEditor(): StudioEditorContextValue {
  const value = use(StudioEditorContext);
  if (!value) {
    throw new Error(
      "useStudioEditor must be used within a StudioEditorContext provider",
    );
  }
  return value;
}
