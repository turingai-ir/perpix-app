import type { CaptionObject } from "../objects/caption/caption-model";
import type { DesignObject } from "../objects/registry";
import type { VideoObject } from "../objects/video/video-model";
import { captionsOfVideo, isLinked } from "./caption-link";
import { endOf, isVisibleAt } from "./timeline";

export type DockMode = "empty" | "video-uncaptioned" | "captioned" | "object";

export interface DockContext {
  mode: DockMode;
  activeVideo: VideoObject | null;
  activeCaption: CaptionObject | null;
  selected: DesignObject | undefined;
  targetObject: DesignObject | null;
}

/**
 * Resolves the editor's current bottom-dock mode and target objects from the selection and playhead.
 * Keeps video and caption actions accessible even when nothing on the canvas is selected.
 */
export function resolveDockContext(
  objects: readonly DesignObject[],
  selectedId: string | null,
  playheadTime: number,
  /** How long the design runs; without it the end of the last clip stands for it. */
  duration?: number,
): DockContext {
  if (objects.length === 0) {
    return {
      mode: "empty",
      activeVideo: null,
      activeCaption: null,
      selected: undefined,
      targetObject: null,
    };
  }

  const total =
    duration ??
    objects.reduce((max, object) => Math.max(max, endOf(object)), 0);
  const selected = objects.find((object) => object.id === selectedId);
  const videos = objects.filter(
    (object): object is VideoObject => object.kind === "video",
  );
  const visibleVideo =
    videos.find((video) => isVisibleAt(video, playheadTime, total)) ??
    videos[0] ??
    null;

  const isLinkedCaption =
    selected?.kind === "caption" && Boolean(selected.videoId);

  if (selected && selected.kind !== "video" && !isLinkedCaption) {
    const activeCaption =
      selected.kind === "caption"
        ? selected
        : visibleVideo
          ? (captionsOfVideo(objects, visibleVideo.id)[0] ?? null)
          : null;
    return {
      mode: "object",
      activeVideo: visibleVideo,
      activeCaption,
      selected,
      targetObject: selected,
    };
  }

  const activeVideo =
    selected?.kind === "video"
      ? selected
      : selected && isLinked(selected)
        ? (videos.find((video) => video.id === selected.videoId) ??
          visibleVideo)
        : visibleVideo;

  if (!activeVideo) {
    return {
      mode: "object",
      activeVideo: null,
      activeCaption: null,
      selected,
      targetObject: selected ?? null,
    };
  }

  const activeCaption = captionsOfVideo(objects, activeVideo.id)[0] ?? null;

  return {
    mode: activeCaption ? "captioned" : "video-uncaptioned",
    activeVideo,
    activeCaption,
    selected,
    targetObject: activeVideo,
  };
}
