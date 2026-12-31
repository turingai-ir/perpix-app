import { captureError } from "@/shared/lib/observability";
import { loadNativeConverter } from "@/shared/platform";
import type { MediaFile } from "../storage/media-file";
import { probeVideo, type ProbedVideo } from "./video-probe";

const mp4Name = (name: string) => `${name.replace(/\.[^.]*$/, "")}.mp4`;

/** In the Android app, by the phone's own codecs; null where there are none or they cannot read the file either. */
async function convertOnPhone(file: File) {
  const converter = await loadNativeConverter();
  if (!converter) return null;
  try {
    const bytes = await converter.convertMedia(file);
    const converted = new File([bytes], mp4Name(file.name), {
      type: "video/mp4",
      lastModified: file.lastModified,
    });
    return { file: converted, probed: await probeVideo(converted) };
  } catch (error) {
    // ffmpeg reads more kinds of files, so it still gets its turn.
    captureError(error);
    return null;
  }
}

/** Makes a video that cannot be decoded here into one that can: the phone's codecs in the app, ffmpeg elsewhere. */
export async function convertVideo(
  file: File,
): Promise<{ file: File; probed: ProbedVideo }> {
  const converted = await convertOnPhone(file);
  if (converted) return converted;
  const { transcodeVideoWithFfmpeg } = await import("./ffmpeg-fallback");
  return transcodeVideoWithFfmpeg(file, probeVideo);
}

/** The sound of a video as an audio-only MP4 by the phone's codecs, or null where that is not possible. */
export async function soundFromPhone(media: MediaFile): Promise<Blob | null> {
  const converter = await loadNativeConverter();
  if (!converter) return null;
  const input =
    media instanceof Blob
      ? media
      : new URL(media.url).pathname.replace(/^\/_perpix_media_\//, "");
  return converter.convertMedia(input, { soundOnly: true }).catch(() => null);
}
