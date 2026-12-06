import {
  AudioSample,
  type AudioSampleSource,
  type InputAudioTrack,
} from "mediabunny";

import type { DesignDocument } from "../model/document";
import { endOf } from "../model/timeline";
import type { VideoObject } from "../objects/video/video-model";
import { openVideo } from "../services/media-input";
import {
  nativeFeed,
  remoteFeed,
  type AudioFeed,
  type AudioFeedHost,
} from "./audio-feed";

export const MIX_RATE = 48_000;
export const MIX_CHANNELS = 2;
/** The mix is made a second at a time, so a long design never holds all its sound in memory. */
const CHUNK = MIX_RATE;

/**
 * Reads one clip's sound as stereo at the mix's rate, in order. There is no `AudioContext` in a worker, so the
 * sound is resampled here, by straight-line steps between samples, which is plenty for a video's sound.
 */
class ClipReader {
  private feed: AudioFeed | null = null;
  private left: Float32Array = new Float32Array(0);
  private right: Float32Array = new Float32Array(0);
  /** Where reading is, in the clip's own samples from the start of what is held. */
  private position = 0;
  private step = 1;
  private ended = false;
  private started = false;

  constructor(
    private readonly openFeed: (from: number, to: number) => AudioFeed,
    private readonly from: number,
    private readonly to: number,
    private readonly volume: number,
  ) {}

  private async fill(): Promise<boolean> {
    this.feed ??= this.openFeed(this.from, this.to);
    const piece = await this.feed.next();
    if (!piece) {
      this.ended = true;
      return false;
    }
    if (!this.started) {
      this.started = true;
      this.step = piece.sampleRate / MIX_RATE;
      // The first piece may begin before the clip does.
      this.position = Math.max(
        0,
        (this.from - piece.timestamp) * piece.sampleRate,
      );
    }
    this.left = join(this.left, piece.left);
    this.right = join(this.right, piece.right);
    return true;
  }

  /** Adds the next `count` frames of the clip into `mix` from `at`. */
  async addInto(mix: [Float32Array, Float32Array], at: number, count: number) {
    for (let index = 0; index < count; index++) {
      const whole = Math.floor(this.position);
      while (whole + 1 >= this.left.length && !this.ended) await this.fill();
      if (whole >= this.left.length) return;
      const next = Math.min(whole + 1, this.left.length - 1);
      const part = this.position - whole;
      mix[0][at + index]! +=
        (this.left[whole]! * (1 - part) + this.left[next]! * part) *
        this.volume;
      mix[1][at + index]! +=
        (this.right[whole]! * (1 - part) + this.right[next]! * part) *
        this.volume;
      this.position += this.step;
    }
    // What has been read is let go.
    const used = Math.min(Math.floor(this.position), this.left.length);
    this.left = this.left.subarray(used);
    this.right = this.right.subarray(used);
    this.position -= used;
  }

  close() {
    this.feed?.close();
  }
}

const join = (a: Float32Array, b: Float32Array) => {
  if (a.length === 0) return b;
  const joined = new Float32Array(a.length + b.length);
  joined.set(a);
  joined.set(b, a.length);
  return joined;
};

interface Clip {
  video: VideoObject;
  openFeed: (from: number, to: number) => AudioFeed;
  reader: ClipReader | null;
  dispose: () => void;
}

/** How a clip's sound is read: decoded here if this worker can, else by the page, else not at all. */
async function feedFor(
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
  media: Readonly<Record<string, Blob>>,
  /** The page, for the sound this worker cannot decode. */
  host: AudioFeedHost | null,
) {
  const clips: Clip[] = [];
  for (const object of document.objects) {
    if (object.kind !== "video" || !object.hasAudio || object.volume === 0)
      continue;
    const file = media[object.mediaId];
    if (!file) continue;
    const input = openVideo(file);
    const track = await input.getPrimaryAudioTrack();
    const openFeed = await feedFor(track, object.mediaId, host);
    if (!openFeed) {
      input.dispose();
      continue;
    }
    clips.push({
      video: object,
      openFeed,
      reader: null,
      dispose: () => input.dispose(),
    });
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
      const first = Math.max(mixed, Math.round(video.start * MIX_RATE));
      const last = Math.min(mixed + count, Math.round(endOf(video) * MIX_RATE));
      if (last <= first) continue;
      clip.reader ??= new ClipReader(
        clip.openFeed,
        video.offset + (first / MIX_RATE - video.start),
        video.offset + video.duration,
        video.volume,
      );
      await clip.reader.addInto(mix, first - mixed, last - first);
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
      for (const clip of clips) {
        clip.reader?.close();
        clip.dispose();
      }
    },
  };
}
