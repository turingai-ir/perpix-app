import type { MediaFile } from "../storage/media-file";
import {
  AudioSample,
  type AudioSampleSource,
  type InputAudioTrack,
} from "mediabunny";

import { cleanKey } from "../model/clean-sound";
import type { DesignDocument } from "../model/document";
import { straightClips, type Piece } from "../model/skips";
import { endOf } from "../model/timeline";
import type { VideoObject } from "../objects/video/video-model";
import { openVideo } from "../services/media-input";
import {
  ClipReader,
  nativeFeed,
  remoteFeed,
  type AudioFeed,
  type AudioFeedHost,
} from "./audio-feed";

export const MIX_RATE = 48_000;
export const MIX_CHANNELS = 2;
/** The mix is made a second at a time, so a long design never holds all its sound in memory. */
const CHUNK = MIX_RATE;

interface Clip {
  video: Piece<VideoObject>;
  openFeed: (from: number, to: number) => AudioFeed;
  reader: ClipReader | null;
}

/** How a clip's sound is read: decoded here if this worker can, else by the page, else not at all. */
export async function feedFor(
  track: InputAudioTrack | null,
  mediaId: string,
  host: AudioFeedHost | null,
) {
  if (!track) return null;
  if (typeof AudioDecoder !== "undefined" && (await track.canDecode())) {
    return (from: number, to: number) => nativeFeed(track, from, to);
  }
  if (!host) return null;
  return (from: number, to: number) => remoteFeed(host, mediaId, from, to);
}

/** The sound of every video that has some, mixed into one stereo track, a second at a time. */
export async function createAudioMixer(
  document: DesignDocument,
  media: Readonly<Record<string, MediaFile>>,
  /** The page, for the sound this worker cannot decode. */
  host: AudioFeedHost | null,
  /** The sound of videos whose noise is taken out, by `mediaId`. */
  clean: Readonly<Record<string, MediaFile>> = {},
) {
  const clips: Clip[] = [];
  const inputs: Array<{ dispose: () => void }> = [];
  for (const object of document.objects) {
    if (object.kind !== "video" || !object.hasAudio || object.volume === 0)
      continue;
    const cleaned = object.denoise ? clean[object.mediaId] : undefined;
    const file = cleaned ?? media[object.mediaId];
    if (!file) continue;
    const input = openVideo(file);
    const track = await input.getPrimaryAudioTrack();
    const openFeed = await feedFor(
      track,
      cleaned ? cleanKey(object.mediaId) : object.mediaId,
      host,
    );
    if (!openFeed) {
      input.dispose();
      continue;
    }
    inputs.push(input);
    for (const video of straightClips(object)) {
      clips.push({ video, openFeed, reader: null });
    }
  }
  const total = Math.round(document.duration * MIX_RATE);
  let mixed = 0;

  const mixChunk = async (source: AudioSampleSource) => {
    const count = Math.min(CHUNK, total - mixed);
    const mix: [Float32Array, Float32Array] = [
      new Float32Array(count),
      new Float32Array(count),
    ];
    for (const clip of clips) {
      const { video } = clip;
      const clipEnd = Math.round(endOf(video) * MIX_RATE);
      const first = Math.max(mixed, Math.round(video.start * MIX_RATE));
      const last = Math.min(mixed + count, clipEnd);
      if (last <= first) continue;
      const speed = video.speed ?? 1;
      clip.reader ??= new ClipReader(
        clip.openFeed,
        video.offset + (first / MIX_RATE - video.start) * speed,
        video.offset + video.duration * speed,
        video.volume,
        MIX_RATE,
        { in: video.fadeIn, out: video.fadeOut },
        speed,
      );
      await clip.reader.addInto(mix, first - mixed, last - first);
      if (last >= clipEnd) clip.reader.close();
    }
    const data = new Float32Array(count * MIX_CHANNELS);
    for (let index = 0; index < count; index++) {
      data[index] = Math.max(-1, Math.min(1, mix[0][index]!));
      data[count + index] = Math.max(-1, Math.min(1, mix[1][index]!));
    }
    const sample = new AudioSample({
      data,
      format: "f32-planar",
      numberOfChannels: MIX_CHANNELS,
      sampleRate: MIX_RATE,
      timestamp: mixed / MIX_RATE,
    });
    await source.add(sample);
    sample.close();
    mixed += count;
  };

  return {
    /** Whether there is any sound to mix. */
    audible: clips.length > 0,
    /** Mixes and hands over the sound up to `time`, so sound and picture reach the file side by side. */
    mixUntil: async (time: number, source: AudioSampleSource) => {
      const until = Math.min(total, Math.round(time * MIX_RATE));
      while (mixed < until) await mixChunk(source);
    },
    dispose: () => {
      for (const clip of clips) clip.reader?.close();
      for (const input of inputs) input.dispose();
    },
  };
}
