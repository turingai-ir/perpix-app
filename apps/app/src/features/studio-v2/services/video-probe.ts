import { ALL_FORMATS, BlobSource, Input } from "mediabunny";

/** The browser cannot decode this video (on iOS, often an HEVC file that Chrome or Firefox are given). */
export class VideoUnsupported extends Error {
  constructor() {
    super("This browser cannot decode the video");
    this.name = "VideoUnsupported";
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

/** Opens a video kept as a `Blob` (a `File` from OPFS or from the picker); it is read in pieces, never whole. */
export const openVideo = (blob: Blob) =>
  new Input({ source: new BlobSource(blob), formats: ALL_FORMATS });

/** What the video is, read from its header and checked against what this browser can decode. */
export async function probeVideo(blob: Blob): Promise<ProbedVideo> {
  const input = openVideo(blob);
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
      hasAudio: !!audio && (await audio.canDecode()),
    };
  } catch (error) {
    if (error instanceof VideoUnsupported) throw error;
    // A file that is not a video, or one in a container mediabunny does not read.
    throw new VideoUnsupported();
  } finally {
    input.dispose();
  }
}
