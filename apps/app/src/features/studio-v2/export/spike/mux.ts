import {
  BufferTarget,
  EncodedPacket,
  EncodedVideoPacketSource,
  Mp4OutputFormat,
  Output,
  StreamTarget,
  type VideoCodec,
} from "mediabunny";

import type { DecoderInfo, RawPacket, SyncHandle } from "./spike-api";

export interface Part {
  decoder: DecoderInfo;
  packets: RawPacket[];
}

const familyOf = (codec: string): VideoCodec => {
  if (codec.startsWith("avc")) return "avc";
  if (codec.startsWith("hvc") || codec.startsWith("hev")) return "hevc";
  if (codec.startsWith("av01")) return "av1";
  return "vp9";
};

const decoderConfig = (decoder: DecoderInfo): VideoDecoderConfig => ({
  codec: decoder.codec,
  codedWidth: decoder.codedWidth,
  codedHeight: decoder.codedHeight,
  description: decoder.description ?? undefined,
});

/**
 * Puts the parts one after the other in one MP4 track. Only the first part's decoder config goes in the file, as it
 * would when chunks encoded apart are joined: whether the later ones still play is what the spike asks.
 */
async function writeParts(output: Output, parts: Part[], fps: number) {
  const source = new EncodedVideoPacketSource(familyOf(parts[0].decoder.codec));
  output.addVideoTrack(source, { frameRate: fps });
  await output.start();
  let offset = 0;
  for (const part of parts) {
    let first = true;
    let end = offset;
    for (const raw of part.packets) {
      const timestamp = offset + raw.timestamp / 1e6;
      const packet = new EncodedPacket(
        new Uint8Array(raw.data),
        raw.type,
        timestamp,
        raw.duration / 1e6,
      );
      await source.add(
        packet,
        first ? { decoderConfig: decoderConfig(part.decoder) } : undefined,
      );
      first = false;
      end = Math.max(end, timestamp + raw.duration / 1e6);
    }
    offset = end;
  }
  await output.finalize();
}

/** The parts joined in an MP4 in memory. */
export async function muxToBuffer(
  parts: Part[],
  fps: number,
): Promise<ArrayBuffer> {
  const target = new BufferTarget();
  const output = new Output({
    format: new Mp4OutputFormat({ fastStart: "in-memory" }),
    target,
  });
  await writeParts(output, parts, fps);
  if (!target.buffer) throw new Error("mux produced nothing");
  return target.buffer;
}

/** The parts joined in a standard MP4 (`fastStart: false`), written where the muxer says through a sync handle. */
export async function muxToHandle(
  parts: Part[],
  fps: number,
  handle: SyncHandle,
): Promise<void> {
  const target = new StreamTarget(
    new WritableStream({
      write: (chunk) => {
        handle.write(chunk.data, { at: chunk.position });
      },
    }),
  );
  const output = new Output({
    format: new Mp4OutputFormat({ fastStart: false }),
    target,
  });
  await writeParts(output, parts, fps);
  handle.flush();
}
