import { openVideo } from "../services/media-input";

/** What a video file says about its own picture, for checking a phone over DevTools. */
export interface RecordingFacts {
  storedWidth: number;
  storedHeight: number;
  rotation: number;
  mirrored: boolean;
}

export async function inspectRecording(
  file: Blob,
): Promise<RecordingFacts | null> {
  const input = openVideo(file);
  try {
    const video = await input.getPrimaryVideoTrack();
    if (!video) return null;
    return {
      storedWidth: await video.getCodedWidth(),
      storedHeight: await video.getCodedHeight(),
      rotation: await video.getRotation(),
      mirrored: await video.getFlip(),
    };
  } catch {
    return null;
  } finally {
    input.dispose();
  }
}
