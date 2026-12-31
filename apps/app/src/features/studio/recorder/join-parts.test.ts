import {
  BufferTarget,
  EncodedAudioPacketSource,
  EncodedPacket,
  EncodedPacketSink,
  EncodedVideoPacketSource,
  Mp4OutputFormat,
  Output,
} from "mediabunny";
import { describe, expect, it } from "vite-plus/test";

import { openVideo } from "../services/media-input";
import { finishRecording } from "./finish-recording";
import { inspectRecording } from "./inspect-recording";

// Just enough H.264 and AAC headers for packets to be copied; nothing here is ever decoded.
const AVCC = new Uint8Array([
  1, 0x42, 0, 0x1f, 0xff, 0xe1, 0, 4, 0x67, 0x42, 0, 0x1f, 1, 0, 4, 0x68, 0xce,
  0x3c, 0x80,
]);

/** A second of "video": ten pictures and as many pieces of sound, each marked with `mark`. */
async function part(mark: number, rotation: 0 | 90 = 0): Promise<Blob> {
  const target = new BufferTarget();
  const output = new Output({
    format: new Mp4OutputFormat({ fastStart: false }),
    target,
  });
  const video = new EncodedVideoPacketSource("avc");
  const audio = new EncodedAudioPacketSource("aac");
  output.addVideoTrack(video, { rotation });
  output.addAudioTrack(audio);
  await output.start();
  for (let index = 0; index < 10; index += 1) {
    const data = new Uint8Array([0, 0, 0, 2, index ? 0x41 : 0x65, mark]);
    const kind = index ? "delta" : "key";
    await video.add(new EncodedPacket(data, kind, index / 10, 0.1), {
      decoderConfig: {
        codec: "avc1.42001f",
        codedWidth: 64,
        codedHeight: 32,
        description: AVCC,
      },
    });
    await audio.add(
      new EncodedPacket(new Uint8Array([mark]), "key", index / 10, 0.1),
      {
        decoderConfig: {
          codec: "mp4a.40.2",
          sampleRate: 48_000,
          numberOfChannels: 1,
          description: new Uint8Array([0x11, 0x88]),
        },
      },
    );
  }
  await output.finalize();
  return new Blob([target.buffer!], { type: "video/mp4" });
}

async function marks(file: Blob): Promise<number[]> {
  const input = openVideo(file);
  const track = (await input.getPrimaryVideoTrack())!;
  const found: number[] = [];
  for await (const packet of new EncodedPacketSink(track).packets()) {
    found.push(packet.data.at(-1)!);
  }
  input.dispose();
  return found;
}

describe("finishRecording", () => {
  it("joins parts in order by copying their packets", async () => {
    const { file } = await finishRecording([await part(1), await part(2)]);
    expect(await marks(file)).toEqual([
      ...Array<number>(10).fill(1),
      ...Array<number>(10).fill(2),
    ]);
    const input = openVideo(file);
    expect(await input.computeDuration()).toBeCloseTo(2, 1);
    expect(await input.getPrimaryAudioTrack()).not.toBeNull();
    input.dispose();
  });

  it("mirrors by the matrix alone, keeping the picture's packets and turn", async () => {
    const recording = await part(7, 90);
    const { file, mirrored } = await finishRecording([recording], {
      mirrored: true,
      method: "matrix",
    });
    expect(mirrored).toBe(true);
    expect(await marks(file)).toEqual(await marks(recording));
    expect(await inspectRecording(file)).toEqual({
      storedWidth: 64,
      storedHeight: 32,
      rotation: 90,
      mirrored: true,
    });
  });

  it("leaves the picture unmirrored when that is not asked for", async () => {
    const { file } = await finishRecording([await part(3), await part(4)]);
    expect((await inspectRecording(file))?.mirrored).toBe(false);
  });
});
