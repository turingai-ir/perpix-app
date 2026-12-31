import type { MediaFile } from "../storage/media-file";
import { canDecodeAudio } from "./audio-buffers";
import { openVideo } from "./media-input";

export { openVideo };

/** The browser cannot decode this video (on iOS, often an HEVC file that Chrome or Firefox are given). */
export class VideoUnsupported extends Error {
  constructor() {
    super("This browser cannot decode the video");
    this.name = "VideoUnsupported";
  }
}

/** The browser has no WebCodecs video decoding at all (Firefox on Android, Safari before 16.4). */
export class VideoBrowserUnsupported extends Error {
  constructor() {
    super("This browser cannot decode video");
    this.name = "VideoBrowserUnsupported";
  }
}

export interface ProbedVideo {
  /** As it is shown, with the phone's rotation applied. */
  width: number;
  height: number;
  duration: number;
  /** It has sound that this browser can decode. */
  hasAudio: boolean;
}

/** What the video is, read from its header and checked against what this browser can decode. */
export async function probeVideo(file: MediaFile): Promise<ProbedVideo> {
  if (typeof VideoDecoder === "undefined") throw new VideoBrowserUnsupported();
  const input = openVideo(file);
  try {
    const video = await input.getPrimaryVideoTrack();
    if (!video || !(await video.canDecode())) throw new VideoUnsupported();
    const audio = await input.getPrimaryAudioTrack();
    const duration = await input.computeDuration();
    if (!(duration > 0)) throw new VideoUnsupported();
    return {
      width: video.displayWidth,
      height: video.displayHeight,
      duration,
      hasAudio: !!audio && (await canDecodeAudio(audio)),
    };
  } catch (error) {
    if (error instanceof VideoUnsupported) throw error;
    if (error instanceof VideoBrowserUnsupported) throw error;
    // A file that is not a video, or one in a container mediabunny does not read.
    throw new VideoUnsupported();
  } finally {
    input.dispose();
  }
}
