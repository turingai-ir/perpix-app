import type { MediaFile } from "../storage/media-file";
import { transfer } from "comlink";

import type { AudioFeedHost, PcmPiece } from "../workers/audio-feed";
import { audioPieces, type AudioPiece } from "./audio-buffers";

/** The rate the page decodes at for an export: the mix's own, so the worker does not resample it again. */
const RATE = 48_000;

const toPcm = ({ buffer, timestamp, offset }: AudioPiece): PcmPiece => {
  const first = Math.round(offset * buffer.sampleRate);
  const left = buffer.getChannelData(0).slice(first);
  const right =
    buffer.numberOfChannels > 1
      ? buffer.getChannelData(1).slice(first)
      : left.slice();
  return { left, right, sampleRate: buffer.sampleRate, timestamp };
};

/**
 * Decodes, on the page, the sound an export worker cannot decode (Safari before 26 has no `AudioDecoder`, and a
 * worker has no `decodeAudioData`), and hands it over a piece at a time.
 */
export function createAudioFeedHost(
  media: Readonly<Record<string, MediaFile>>,
): AudioFeedHost & { dispose: () => void } {
  const feeds = new Map<number, AsyncGenerator<AudioPiece, void, unknown>>();
  let context: OfflineAudioContext | null = null;
  let count = 0;
  return {
    open: async (mediaId, from, to) => {
      const file = media[mediaId];
      if (!file) throw new Error(`No file for ${mediaId}`);
      context ??= new OfflineAudioContext(2, 1, RATE);
      const id = ++count;
      feeds.set(id, audioPieces(file, context, from, to));
      return id;
    },
    next: async (id) => {
      const result = await feeds.get(id)?.next();
      if (!result || result.done) return null;
      const piece = toPcm(result.value);
      return transfer(piece, [piece.left.buffer, piece.right.buffer]);
    },
    close: async (id) => {
      await feeds.get(id)?.return();
      feeds.delete(id);
    },
    dispose: () => {
      for (const feed of feeds.values()) void feed.return();
      feeds.clear();
    },
  };
}
