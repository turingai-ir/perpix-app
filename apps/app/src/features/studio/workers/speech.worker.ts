import { expose } from "comlink";

import { loudnessOf, speechSpans } from "../model/speech-spans";
import { openVideo } from "../services/media-input";
import { ClipReader } from "./audio-feed";
import { loadSpeechMeter } from "./denoise-rnnoise";
import { MIX_RATE, feedFor } from "./export-audio";
import type { SpeechApi } from "./speech-api";

/** The sound is heard this many seconds at a time, so a long video never holds all its sound in memory. */
const CHUNK_SECONDS = 1;

const api: SpeechApi = {
  find: async (file, mediaId, onProgress, audioHost) => {
    const input = openVideo(file);
    let reader: ClipReader | null = null;
    let meter: Awaited<ReturnType<typeof loadSpeechMeter>> | null = null;
    try {
      const track = await input.getPrimaryAudioTrack();
      const openFeed = await feedFor(track, mediaId, audioHost);
      if (!track || !openFeed) return null;
      const duration = await track.computeDuration();
      if (!(duration > 0)) return null;
      meter = await loadSpeechMeter();
      const { frame } = meter;
      reader = new ClipReader(openFeed, 0, duration, 1, MIX_RATE);
      const chances: number[] = [];
      const loudness: number[] = [];
      const perChunk = Math.round((CHUNK_SECONDS * MIX_RATE) / frame) * frame;
      const total = Math.ceil((duration * MIX_RATE) / frame) * frame;
      for (let read = 0; read < total; read += perChunk) {
        const count = Math.min(perChunk, total - read);
        const mix: [Float32Array, Float32Array] = [
          new Float32Array(count),
          new Float32Array(count),
        ];
        await reader.addInto(mix, 0, count);
        const mono = mix[0].map((left, index) => (left + mix[1][index]!) / 2);
        for (let at = 0; at < count; at += frame) {
          const samples = mono.subarray(at, at + frame);
          loudness.push(loudnessOf(samples));
          chances.push(meter.chanceOf(samples));
        }
        onProgress(Math.min(99, Math.floor(((read + count) / total) * 100)));
      }
      // A frame of the meter is 480 samples at 48 kHz, the envelope's step.
      return {
        speech: speechSpans(chances, loudness, frame / MIX_RATE),
        envelope: Float32Array.from(loudness),
      };
    } finally {
      reader?.close();
      meter?.destroy();
      input.dispose();
    }
  },
};

expose(api);
