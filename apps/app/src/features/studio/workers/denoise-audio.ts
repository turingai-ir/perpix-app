import type { MediaFile } from "../services/media-file";
import { registerMp3Encoder } from "@mediabunny/mp3-encoder";
import {
  AudioSample,
  AudioSampleSource,
  BufferTarget,
  Mp4OutputFormat,
  Output,
  QUALITY_HIGH,
  canEncodeAudio,
  getFirstEncodableAudioCodec,
} from "mediabunny";

import { DelayTrimmer } from "../model/denoise-trim";
import { openVideo } from "../services/media-input";
import { ClipReader, type AudioFeedHost } from "./audio-feed";
import type { DenoiseResult } from "./denoise-api";
import { channelRunners, type ChannelRunner } from "./denoise-channels";
import { loadDenoiseEngine, type DenoiseEngine } from "./denoise-engine";
import { MIX_CHANNELS, MIX_RATE, feedFor } from "./export-audio";

/** The sound is made a second at a time, so a long video never holds all its sound in memory. */
const CHUNK = MIX_RATE;

export class DenoiseCancelled extends Error {
  constructor() {
    super("The denoise was cancelled");
    this.name = "DenoiseCancelled";
  }
}

/** `length` samples up to a whole number of frames. */
const padded = (engine: DenoiseEngine, length: number) =>
  Math.ceil(length / engine.frame) * engine.frame;

/**
 * The sound of `file` with its noise taken out, as an MP4 of sound only, or null when the file has no sound this
 * browser can decode or encode. The sound is read, cleaned and written a second at a time, and the delay the engine
 * adds is taken back out, so the result runs exactly with the picture of the file it came from.
 */
export async function denoiseAudio(
  file: MediaFile,
  mediaId: string,
  onProgress: (percent: number) => void,
  isCancelled: () => boolean,
  host: AudioFeedHost | null,
): Promise<DenoiseResult | null> {
  const input = openVideo(file);
  const engine = await loadDenoiseEngine();
  let runners: ChannelRunner[] = [];
  let reader: ClipReader | null = null;
  try {
    const track = await input.getPrimaryAudioTrack();
    const openFeed = await feedFor(track, mediaId, host);
    if (!track || !openFeed) return null;
    const duration = await track.computeDuration();
    if (!(duration > 0)) return null;

    if (!(await canEncodeAudio("aac"))) registerMp3Encoder();
    const codec = await getFirstEncodableAudioCodec(["aac", "mp3"], {
      numberOfChannels: MIX_CHANNELS,
      sampleRate: MIX_RATE,
    });
    if (!codec) return null;

    const output = new Output({
      format: new Mp4OutputFormat({ fastStart: "in-memory" }),
      target: new BufferTarget(),
    });
    const sound = new AudioSampleSource({ codec, bitrate: QUALITY_HIGH });
    output.addAudioTrack(sound);
    await output.start();

    // A recording with one channel fills both sides of the mix with the same sound: it is cleaned once.
    const mono = (await track.getNumberOfChannels()) === 1;
    runners = channelRunners(engine, mono ? 1 : MIX_CHANNELS);
    const clean = async (mix: Float32Array[]) => {
      const out = await Promise.all(
        runners.map((runner, index) => runner.run(mix[index]!)),
      );
      return Array.from({ length: MIX_CHANNELS }, (_, i) => out[i] ?? out[0]!);
    };

    reader = new ClipReader(openFeed, 0, duration, 1, MIX_RATE);
    const total = Math.round(duration * MIX_RATE);
    const trimmers = Array.from({ length: MIX_CHANNELS }).map(
      () => new DelayTrimmer(total, engine.delay),
    );
    let read = 0;
    let written = 0;
    let lastPercent = -1;

    const emit = async (channels: Float32Array[]) => {
      const kept = channels.map((samples, index) =>
        trimmers[index]!.trim(samples),
      );
      const count = kept[0]!.length;
      if (count === 0) return;
      const data = new Float32Array(count * MIX_CHANNELS);
      kept.forEach((samples, index) => data.set(samples, index * count));
      const sample = new AudioSample({
        data,
        format: "f32-planar",
        numberOfChannels: MIX_CHANNELS,
        sampleRate: MIX_RATE,
        timestamp: written / MIX_RATE,
      });
      await sound.add(sample);
      sample.close();
      written += count;
    };

    while (read < total) {
      if (isCancelled()) throw new DenoiseCancelled();
      const count = Math.min(CHUNK, total - read);
      const mix: [Float32Array, Float32Array] = [
        new Float32Array(padded(engine, count)),
        new Float32Array(padded(engine, count)),
      ];
      await reader.addInto(mix, 0, count);
      await emit(await clean(mix));
      read += count;
      const percent = Math.min(99, Math.floor((read / total) * 100));
      if (percent !== lastPercent) {
        lastPercent = percent;
        onProgress(percent);
      }
    }
    // What the engine is still holding comes out when it is given silence.
    const silence = new Float32Array(padded(engine, engine.delay));
    await emit(await clean([silence, silence]));

    sound.close();
    await output.finalize();
    const { buffer } = output.target as BufferTarget;
    if (!buffer) throw new Error("The sound has no bytes");
    onProgress(100);
    return { buffer, mimeType: "audio/mp4" };
  } finally {
    reader?.close();
    for (const runner of runners) runner.close();
    input.dispose();
  }
}
