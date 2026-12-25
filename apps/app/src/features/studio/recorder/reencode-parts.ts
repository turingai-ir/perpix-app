import {
  AudioSampleSink,
  AudioSampleSource,
  BufferTarget,
  CanvasSink,
  Mp4OutputFormat,
  Output,
  VideoSample,
  VideoSampleSource,
  canEncodeAudio,
  canEncodeVideo,
} from "mediabunny";

import type { PartSource } from "./join-parts";

const VIDEO_BITRATE = 6_000_000;
const AUDIO_BITRATE = 128_000;

const even = (value: number) => Math.round(value / 2) * 2;

/** Every part drawn upright at the first one's size and encoded again: for parts that cannot simply be copied. */
export async function reencodeParts(
  parts: readonly PartSource[],
): Promise<Blob> {
  const [{ video }] = parts;
  const width = even(video.displayWidth);
  const height = even(video.displayHeight);
  const target = new BufferTarget();
  const output = new Output({
    format: new Mp4OutputFormat({ fastStart: "in-memory" }),
    target,
  });
  const pictures = new VideoSampleSource({
    codec: (await canEncodeVideo("avc", { width, height })) ? "avc" : "vp9",
    bitrate: VIDEO_BITRATE,
  });
  output.addVideoTrack(pictures);
  const heard = parts.find((part) => part.audio)?.audio;
  let sound: AudioSampleSource | null = null;
  if (heard) {
    sound = new AudioSampleSource({
      codec: (await canEncodeAudio("aac")) ? "aac" : "opus",
      bitrate: AUDIO_BITRATE,
      transform: {
        sampleRate: heard.sampleRate,
        numberOfChannels: heard.numberOfChannels,
      },
    });
    output.addAudioTrack(sound);
  }
  await output.start();
  let offset = 0;
  for (const part of parts) {
    const shift = offset - part.base;
    const frames = new CanvasSink(part.video, {
      width,
      height,
      fit: "contain",
    });
    const draw = async () => {
      for await (const frame of frames.canvases()) {
        const sample = new VideoSample(frame.canvas, {
          timestamp: Math.max(0, frame.timestamp + shift),
          duration: frame.duration,
        });
        await pictures.add(sample);
        sample.close();
      }
    };
    const play = async () => {
      if (!part.audio || !sound) return;
      for await (const sample of new AudioSampleSink(part.audio).samples()) {
        sample.setTimestamp(Math.max(0, sample.timestamp + shift));
        await sound.add(sample);
        sample.close();
      }
    };
    await Promise.all([draw(), play()]);
    offset += part.length;
  }
  await output.finalize();
  if (!target.buffer) throw new Error("The parts could not be joined");
  return new Blob([target.buffer], { type: "video/mp4" });
}
