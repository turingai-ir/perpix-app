import type { MediaFile } from "../storage/media-file";
import {
  AudioBufferSink,
  BufferTarget,
  EncodedAudioPacketSource,
  EncodedPacketSink,
  Mp4OutputFormat,
  Output,
  type InputAudioTrack,
} from "mediabunny";

import { openVideo } from "./media-input";

/** A piece of a video's sound, decoded. Play it from `offset` seconds into `buffer`; that moment is `timestamp`. */
export interface AudioPiece {
  buffer: AudioBuffer;
  timestamp: number;
  offset: number;
}

/**
 * How long a piece is when the browser has no `AudioDecoder` (Safari before 26, iOS 16.4 to 18): a few seconds
 * decoded at a time keep a phone's memory low for a ten-minute video.
 */
export const AUDIO_SEGMENT_SECONDS = 8;
/** Audio packets lean on the one before them; each piece is decoded from a little earlier and trimmed. */
const PREROLL = 0.1;
/** The sound codecs Safari's `decodeAudioData` opens inside an MP4. */
const FALLBACK_CODECS = new Set(["aac", "mp3"]);

const hasAudioDecoder = () => typeof AudioDecoder !== "undefined";
const hasDecodeAudioData = () => typeof AudioContext !== "undefined";

/** Whether the sound of `track` can be decoded here, natively or by the fallback. Only the page has the fallback. */
export async function canDecodeAudio(track: InputAudioTrack): Promise<boolean> {
  if (hasAudioDecoder() && (await track.canDecode())) return true;
  return hasDecodeAudioData() && FALLBACK_CODECS.has(track.codec ?? "");
}

/** The packets from `from` to `to`, put back in an MP4 of their own without decoding, for `decodeAudioData`. */
export async function remuxAudio(
  track: InputAudioTrack,
  sink: EncodedPacketSink,
  from: number,
  to: number,
): Promise<{ bytes: ArrayBuffer; start: number } | null> {
  const first = await sink.getPacket(Math.max(0, from - PREROLL));
  const startPacket = first ?? (await sink.getFirstPacket());
  if (!startPacket || startPacket.timestamp >= to) return null;
  const config = await track.getDecoderConfig();
  const codec = track.codec;
  if (!config || !codec) return null;
  const target = new BufferTarget();
  const output = new Output({ format: new Mp4OutputFormat(), target });
  const source = new EncodedAudioPacketSource(codec);
  output.addAudioTrack(source);
  await output.start();
  const start = startPacket.timestamp;
  let added = false;
  for await (const packet of sink.packets(startPacket)) {
    if (packet.timestamp >= to) break;
    await source.add(
      packet.clone({ timestamp: packet.timestamp - start }),
      added ? undefined : { decoderConfig: config },
    );
    added = true;
  }
  source.close();
  await output.finalize();
  return target.buffer ? { bytes: target.buffer, start } : null;
}

async function* fallbackPieces(
  track: InputAudioTrack,
  context: BaseAudioContext,
  from: number,
  to: number,
): AsyncGenerator<AudioPiece, void, unknown> {
  const sink = new EncodedPacketSink(track);
  for (let at = from; at < to; at += AUDIO_SEGMENT_SECONDS) {
    const end = Math.min(to, at + AUDIO_SEGMENT_SECONDS);
    const piece = await remuxAudio(track, sink, at, end);
    if (!piece) return;
    const buffer = await context.decodeAudioData(piece.bytes);
    yield { buffer, timestamp: at, offset: Math.max(0, at - piece.start) };
  }
}

/**
 * The sound of `file` from `from` to `to` seconds, decoded a piece at a time: with WebCodecs where the browser
 * has it, else by `decodeAudioData`, which needs a page (not a worker).
 */
export async function* audioPieces(
  file: MediaFile,
  context: BaseAudioContext,
  from: number,
  to: number,
): AsyncGenerator<AudioPiece, void, unknown> {
  const input = openVideo(file);
  try {
    const track = await input.getPrimaryAudioTrack();
    if (!track) return;
    if (hasAudioDecoder() && (await track.canDecode())) {
      for await (const { buffer, timestamp } of new AudioBufferSink(
        track,
      ).buffers(from, to)) {
        yield { buffer, timestamp, offset: 0 };
      }
      return;
    }
    if (hasDecodeAudioData()) yield* fallbackPieces(track, context, from, to);
  } finally {
    input.dispose();
  }
}
