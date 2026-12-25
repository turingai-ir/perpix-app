import {
  BufferTarget,
  EncodedAudioPacketSource,
  EncodedPacketSink,
  EncodedVideoPacketSource,
  Mp4OutputFormat,
  Output,
  StreamTarget,
  WebMOutputFormat,
  type Input,
  type InputAudioTrack,
  type InputVideoTrack,
} from "mediabunny";

import { openVideo } from "../services/media-input";
import { BlobSink } from "./blob-sink";
import { reencodeParts } from "./reencode-parts";

export interface PartSource {
  video: InputVideoTrack;
  audio: InputAudioTrack | null;
  /** The first moment of the part in its own file, and how long it is from there, in seconds. */
  base: number;
  length: number;
}

async function describe(input: Input): Promise<PartSource> {
  const video = await input.getPrimaryVideoTrack();
  if (!video) throw new Error("A part has no picture");
  const audio = await input.getPrimaryAudioTrack();
  const tracks = audio ? [video, audio] : [video];
  const starts = await Promise.all(
    tracks.map((track) => track.getFirstTimestamp()),
  );
  const base = Math.min(...starts);
  const end = await input.computeDuration();
  return { video, audio, base, length: end - base };
}

const bytes = (data: AllowSharedBufferSource | undefined): string => {
  if (!data) return "";
  const view = ArrayBuffer.isView(data)
    ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength)
    : new Uint8Array(data);
  return view.join(".");
};

/** What must be the same in two parts for their packets to go into one track as they are. */
async function shapeOf({ video, audio }: PartSource): Promise<string> {
  const picture = await video.getDecoderConfig();
  const sound = audio ? await audio.getDecoderConfig() : null;
  return JSON.stringify([
    await video.getCodec(),
    picture?.codedWidth,
    picture?.codedHeight,
    bytes(picture?.description),
    await video.getRotation(),
    await video.getFlip(),
    audio ? await audio.getCodec() : null,
    sound?.sampleRate,
    sound?.numberOfChannels,
    bytes(sound?.description),
  ]);
}

async function copyTrack(
  track: InputVideoTrack | InputAudioTrack,
  source: EncodedVideoPacketSource | EncodedAudioPacketSource,
  shift: number,
): Promise<void> {
  const config = await track.getDecoderConfig();
  const meta = { decoderConfig: config ?? undefined };
  for await (const packet of new EncodedPacketSink(track).packets()) {
    const moved = packet.clone({ timestamp: packet.timestamp + shift });
    await source.add(moved, meta as never);
  }
}

/** The packets of every part, one after another, into one file: nothing is decoded and nothing is lost. */
async function copyParts(parts: readonly PartSource[]): Promise<Blob> {
  const [{ video, audio }] = parts;
  const codec = await video.getCodec();
  if (!codec) throw new Error("A part cannot be read");
  // VP8 has no place in an MP4, so such parts stay a WebM.
  const webm = codec === "vp8";
  const sink = new BlobSink();
  const buffer = new BufferTarget();
  const output = new Output({
    format: webm
      ? new WebMOutputFormat()
      : new Mp4OutputFormat({ fastStart: false }),
    target: webm ? buffer : new StreamTarget(sink.writable, { chunked: true }),
  });
  const pictures = new EncodedVideoPacketSource(codec);
  output.addVideoTrack(pictures, {
    rotation: await video.getRotation(),
    flip: await video.getFlip(),
  });
  const soundCodec = audio ? await audio.getCodec() : null;
  const sound = soundCodec ? new EncodedAudioPacketSource(soundCodec) : null;
  if (sound) output.addAudioTrack(sound);
  await output.start();
  let offset = 0;
  for (const part of parts) {
    const shift = offset - part.base;
    await Promise.all([
      copyTrack(part.video, pictures, shift),
      part.audio && sound ? copyTrack(part.audio, sound, shift) : null,
    ]);
    offset += part.length;
  }
  await output.finalize();
  if (!webm) return sink.toBlob("video/mp4");
  return new Blob(buffer.buffer ? [buffer.buffer] : [], { type: "video/webm" });
}

/**
 * The parts as one video. Parts of one camera are copied; where they differ (the app was opened again and the phone
 * gave another size) they are encoded again, to the shape of the first.
 */
export async function joinParts(parts: readonly Blob[]): Promise<Blob> {
  const inputs = parts.map((part) => openVideo(part));
  try {
    const sources = await Promise.all(inputs.map(describe));
    const shapes = await Promise.all(sources.map(shapeOf));
    const same = shapes.every((shape) => shape === shapes[0]);
    return same ? await copyParts(sources) : await reencodeParts(sources);
  } finally {
    inputs.forEach((input) => input.dispose());
  }
}
