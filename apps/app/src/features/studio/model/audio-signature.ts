/** What decides how a video sounds on the design's time; anything else about the video does not. */
interface SoundOf {
  id: string;
  mediaId: string;
  start: number;
  duration: number;
  offset: number;
  skips?: ReadonlyArray<readonly [number, number]>;
  speed?: number;
  volume: number;
  hasAudio: boolean;
  /** A video whose noise is taken out sounds different, and must start its sound again. */
  denoise?: boolean;
}

/**
 * A string that is the same while the sound of the videos is the same. Moving or restyling a video during
 * playback must not restart the audio; changing its timing, file or volume must.
 */
export const audioSignature = (videos: readonly SoundOf[]): string =>
  videos
    .filter((video) => video.hasAudio)
    .map(
      (video) =>
        `${video.id}|${video.mediaId}|${video.start}|${video.duration}|${video.offset}|${video.speed ?? 1}|${video.volume}|${video.denoise ? 1 : 0}|${video.skips?.join(" ") ?? ""}`,
    )
    .sort()
    .join(";");
