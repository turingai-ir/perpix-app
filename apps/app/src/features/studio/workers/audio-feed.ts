import { AudioSampleSink, type InputAudioTrack } from "mediabunny";

/** A piece of decoded sound as plain arrays, so it can cross from the page to a worker. */
export interface PcmPiece {
  left: Float32Array;
  right: Float32Array;
  sampleRate: number;
  /** The moment of the video the first sample is, in seconds. */
  timestamp: number;
}

/** A clip's sound from one moment to another, a piece at a time; null once it ends. */
export interface AudioFeed {
  next: () => Promise<PcmPiece | null>;
  close: () => void;
}

/**
 * Where the export worker gets sound it cannot decode itself. Safari before 26 has no `AudioDecoder`; its page
 * can still decode with `decodeAudioData`, which a worker does not have.
 */
export interface AudioFeedHost {
  open: (mediaId: string, from: number, to: number) => Promise<number>;
  next: (feed: number) => Promise<PcmPiece | null>;
  close: (feed: number) => Promise<void>;
}

/** Sound decoded by WebCodecs in the worker itself. */
export function nativeFeed(
  track: InputAudioTrack,
  from: number,
  to: number,
): AudioFeed {
  const samples = new AudioSampleSink(track).samples(from, to);
  return {
    next: async () => {
      const result = await samples.next();
      if (result.done) return null;
      const sample = result.value;
      const planes = [0, 1].map((channel) => {
        const plane = new Float32Array(sample.numberOfFrames);
        sample.copyTo(plane, {
          planeIndex: Math.min(channel, sample.numberOfChannels - 1),
          format: "f32-planar",
        });
        return plane;
      });
      const piece = {
        left: planes[0]!,
        right: planes[1]!,
        sampleRate: sample.sampleRate,
        timestamp: sample.timestamp,
      };
      sample.close();
      return piece;
    },
    close: () => void samples.return(),
  };
}

/** Sound decoded on the page and sent over. */
export function remoteFeed(
  host: AudioFeedHost,
  mediaId: string,
  from: number,
  to: number,
): AudioFeed {
  const opened = host.open(mediaId, from, to);
  return {
    next: async () => host.next(await opened),
    close: () => void opened.then((id) => host.close(id)).catch(() => {}),
  };
}

const joinPcm = (a: Float32Array, b: Float32Array) => {
  if (a.length === 0) return b;
  const joined = new Float32Array(a.length + b.length);
  joined.set(a);
  joined.set(b, a.length);
  return joined;
};

/** How long the sound takes to come up after a cut and to go down before one, in seconds: enough not to click. */
export const CUT_FADE = 0.008;

/**
 * Reads one clip's sound as stereo at `mixRate`, in order. There is no `AudioContext` in a worker, so the
 * sound is resampled here by straight-line steps between samples, which is plenty for a video's sound.
 */
export class ClipReader {
  private feed: AudioFeed | null = null;
  private left: Float32Array = new Float32Array(0);
  private right: Float32Array = new Float32Array(0);
  /** Where reading is, in the clip's own samples from the start of what is held. */
  private position = 0;
  private step = 1;
  private ended = false;
  private started = false;
  /** Frames handed out, which says how far into the clip a frame is. */
  private given = 0;

  constructor(
    private readonly openFeed: (from: number, to: number) => AudioFeed,
    private readonly from: number,
    private readonly to: number,
    private readonly volume: number,
    private readonly mixRate = 48_000,
    /** Which ends of the clip are cuts. */
    private readonly fade: { in?: boolean; out?: boolean } = {},
  ) {}

  private gain(): number {
    const ramp = CUT_FADE * this.mixRate;
    let gain = 1;
    if (this.fade.in) gain = Math.min(gain, this.given / ramp);
    if (this.fade.out) {
      const left = (this.to - this.from) * this.mixRate - this.given;
      gain = Math.min(gain, Math.max(0, left) / ramp);
    }
    return this.volume * gain;
  }

  private async fill(): Promise<boolean> {
    this.feed ??= this.openFeed(this.from, this.to);
    const piece = await this.feed.next();
    if (!piece) {
      this.ended = true;
      return false;
    }
    if (!this.started) {
      this.started = true;
      this.step = piece.sampleRate / this.mixRate;
      // The first piece may begin before the clip does.
      this.position = Math.max(
        0,
        (this.from - piece.timestamp) * piece.sampleRate,
      );
    }
    this.left = joinPcm(this.left, piece.left);
    this.right = joinPcm(this.right, piece.right);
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
      const gain = this.gain();
      this.given += 1;
      mix[0][at + index]! +=
        (this.left[whole]! * (1 - part) + this.left[next]! * part) * gain;
      mix[1][at + index]! +=
        (this.right[whole]! * (1 - part) + this.right[next]! * part) * gain;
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
