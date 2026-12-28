import type { DesignObject } from "../objects/registry";
import type { DesignDocument } from "./document";

type Caption = Extract<DesignObject, { kind: "caption" }>;

/** Whether `object` is a caption that follows a video: part of that video, not a clip of its own. */
export const isLinked = (object: DesignObject): object is Caption =>
  object.kind === "caption" && !!object.videoId;

/** The captions that follow the video `videoId`. */
export const captionsOfVideo = (
  objects: readonly DesignObject[],
  videoId: string,
): Caption[] =>
  objects.filter(
    (object): object is Caption =>
      isLinked(object) && object.videoId === videoId,
  );

/** The video a caption follows when `object` is one, else `object` itself: cutting or copying a caption acts on its video. */
export const subjectOf = (
  objects: readonly DesignObject[],
  object: DesignObject,
): DesignObject =>
  (isLinked(object) && objects.find((other) => other.id === object.videoId)) ||
  object;

/**
 * Copies the captions of the video `from` for the video `to`, just above `index`. They share the words, so a cut
 * or a copy of a video costs nothing more to caption.
 */
export const copyCaptions = (
  draft: DesignDocument,
  from: string,
  to: string,
  index: number,
) => {
  const copies = captionsOfVideo(draft.objects, from).map(
    (caption): Caption => ({
      ...(JSON.parse(JSON.stringify(caption)) as Caption),
      id: crypto.randomUUID(),
      videoId: to,
    }),
  );
  draft.objects.splice(index, 0, ...copies);
};

/**
 * Makes every caption run exactly with its video, and drops those whose video is gone. Run after every edit, so
 * no way of changing a video (cutting, trimming, moving, resizing the design) can leave its caption behind.
 */
export const followVideos = (draft: DesignDocument) => {
  for (let index = draft.objects.length - 1; index >= 0; index -= 1) {
    const caption = draft.objects[index];
    if (!caption || !isLinked(caption)) continue;
    const video = draft.objects.find((object) => object.id === caption.videoId);
    if (video?.kind !== "video") {
      draft.objects.splice(index, 1);
      continue;
    }
    if (caption.start !== video.start) caption.start = video.start;
    if (caption.duration !== video.duration) caption.duration = video.duration;
    if (caption.offset !== video.offset) caption.offset = video.offset;
    if (caption.speed !== video.speed) caption.speed = video.speed;
    if (JSON.stringify(caption.skips) !== JSON.stringify(video.skips)) {
      caption.skips = video.skips?.map(([from, to]) => [from, to]);
    }
  }
};
