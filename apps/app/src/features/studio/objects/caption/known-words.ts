import { captionsOfVideo } from "../../model/caption-link";
import type { DesignObject } from "../design-object";
import type { VideoObject } from "../video/video-model";
import type { SpokenWord } from "./caption-model";

/** What identifies the file a video plays, so the same file added twice is known. */
export const sourceKey = ({ source }: VideoObject): string =>
  source.kind === "gallery"
    ? `gallery:${source.fileId}`
    : `local:${source.name}:${source.size}:${source.lastModified}`;

/**
 * The words already made for the same file in another clip of this design, or undefined. Making them costs
 * PerPix money, so a file is heard once however many times it is cut or added. Words made another way (English
 * words in Persian script, not Latin) are not the words asked for, so they are not reused.
 */
export const knownWords = (
  objects: readonly DesignObject[],
  video: VideoObject,
  latinWords = true,
  speakers = false,
): SpokenWord[] | undefined => {
  const key = sourceKey(video);
  for (const other of objects) {
    if (other.kind !== "video" || other.id === video.id) continue;
    if (sourceKey(other) !== key) continue;
    const [caption] = captionsOfVideo(objects, other.id);
    if (
      caption &&
      (caption.latinWords ?? true) === latinWords &&
      (caption.speakers ?? false) === speakers
    ) {
      return caption.words;
    }
  }
  return undefined;
};
