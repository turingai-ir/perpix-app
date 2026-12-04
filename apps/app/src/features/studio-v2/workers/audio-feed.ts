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
