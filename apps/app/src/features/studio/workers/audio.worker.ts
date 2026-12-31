import type { MediaFile } from "../storage/media-file";
import { expose } from "comlink";
import { EncodedPacketSink, type InputAudioTrack } from "mediabunny";

import { AUDIO_SEGMENT_SECONDS, remuxAudio } from "../services/audio-buffers";
import { openVideo } from "../services/media-input";
import { ClipReader, nativeFeed, type AudioFeed } from "./audio-feed";

export interface WorkerAudioClip {
  file: MediaFile;
  start: number;
  duration: number;
  offset: number;
  volume: number;
  speed?: number;
  /** An end that is a cut, where the sound is faded. */
  fadeIn?: boolean;
  fadeOut?: boolean;
}

export interface DecodedPcm {
  left: Float32Array;
  right: Float32Array;
  sampleRate: number;
}

export type DecodeBytesFn = (bytes: ArrayBuffer) => Promise<DecodedPcm>;

export interface AudioWorkerApi {
  start: (
    clips: readonly WorkerAudioClip[],
    fromTime: number,
    sampleRate: number,
    generation: number,
    workletPort: MessagePort,
    decodeBytes: DecodeBytesFn,
    rate?: number,
  ) => Promise<void>;
  stop: (generation: number) => void;
}

/** How far ahead of the worklet's consumed cursor the worker keeps PCM buffered. */
const AHEAD_SECONDS = 3.5;
const CHUNK_SECONDS = 0.25;

let activeGeneration = 0;
let activePort: MessagePort | null = null;
let wakeWaiter: (() => void) | null = null;

const wake = () => {
  const resolve = wakeWaiter;
  wakeWaiter = null;
  resolve?.();
};

const closeActivePort = () => {
  if (!activePort) return;
  activePort.onmessage = null;
  activePort.close();
  activePort = null;
};

function fallbackFeed(
  track: InputAudioTrack,
  from: number,
  to: number,
  decodeBytes: DecodeBytesFn,
): AudioFeed {
  const sink = new EncodedPacketSink(track);
  let at = from;
  let closed = false;
  return {
    next: async () => {
      if (closed || at >= to) return null;
      const end = Math.min(to, at + AUDIO_SEGMENT_SECONDS);
      const piece = await remuxAudio(track, sink, at, end);
      if (!piece || closed) return null;
      const decoded = await decodeBytes(piece.bytes);
      const trim = Math.max(
        0,
        Math.round((at - piece.start) * decoded.sampleRate),
      );
      const left = trim > 0 ? decoded.left.subarray(trim) : decoded.left;
      const right = trim > 0 ? decoded.right.subarray(trim) : decoded.right;
      const timestamp = at;
      at = end;
      return { left, right, sampleRate: decoded.sampleRate, timestamp };
    },
    close: () => {
      closed = true;
    },
  };
}

async function openFeedFor(
  track: InputAudioTrack,
  decodeBytes: DecodeBytesFn,
): Promise<((from: number, to: number) => AudioFeed) | null> {
  if (typeof AudioDecoder !== "undefined" && (await track.canDecode())) {
    return (from, to) => nativeFeed(track, from, to);
  }
  const codec = track.codec ?? "";
  if (codec !== "aac" && codec !== "mp3") return null;
  return (from, to) => fallbackFeed(track, from, to, decodeBytes);
}

type OpenFeed = (from: number, to: number) => AudioFeed;

interface OpenedClip {
  clip: WorkerAudioClip;
  openFeed: OpenFeed;
  reader: ClipReader | null;
}

const api: AudioWorkerApi = {
  start: async (
    clips,
    fromTime,
    sampleRate,
    generation,
    workletPort,
    decodeBytes,
    rate = 1,
  ) => {
    activeGeneration = generation;
    closeActivePort();
    wake();
    activePort = workletPort;

    let sentFrames = 0;
    let consumedFrames = 0;
    workletPort.onmessage = (event: MessageEvent) => {
      const msg = event.data as {
        type?: string;
        generation?: number;
        frames?: number;
      } | null;
      if (!msg || msg.generation !== generation) return;
      if (msg.type === "consumed" && typeof msg.frames === "number") {
        consumedFrames += msg.frames;
        wake();
      }
    };

    const opened: OpenedClip[] = [];
    // The stretches of one video share its file: it is opened once for all of them.
    const files = new Map<
      MediaFile,
      { openFeed: OpenFeed | null; dispose: () => void }
    >();
    const openFile = async (file: MediaFile) => {
      const known = files.get(file);
      if (known) return known;
      const input = openVideo(file);
      const entry = {
        openFeed: null as OpenFeed | null,
        dispose: () => input.dispose(),
      };
      files.set(file, entry);
      const track = await input.getPrimaryAudioTrack();
      entry.openFeed = track ? await openFeedFor(track, decodeBytes) : null;
      return entry;
    };
    try {
      for (const clip of clips) {
        if (activeGeneration !== generation) return;
        if (clip.start + clip.duration <= fromTime || clip.volume === 0)
          continue;
        const { openFeed } = await openFile(clip.file);
        if (openFeed) opened.push({ clip, openFeed, reader: null });
      }
      if (opened.length === 0 || activeGeneration !== generation) return;

      const chunkFrames = Math.max(256, Math.round(sampleRate * CHUNK_SECONDS));
      const maxEndSample = opened.reduce(
        (max, item) =>
          Math.max(
            max,
            Math.round(
              ((item.clip.start + item.clip.duration - fromTime) / rate) *
                sampleRate,
            ),
          ),
        0,
      );
      let mixed = 0;

      while (mixed < maxEndSample && activeGeneration === generation) {
        while (
          activeGeneration === generation &&
          (sentFrames - consumedFrames) / sampleRate >= AHEAD_SECONDS
        ) {
          await new Promise<void>((resolve) => {
            wakeWaiter = resolve;
          });
        }
        if (activeGeneration !== generation) break;

        const count = Math.min(chunkFrames, maxEndSample - mixed);
        const mix: [Float32Array, Float32Array] = [
          new Float32Array(count),
          new Float32Array(count),
        ];
        let activeCount = 0;
        for (const item of opened) {
          const { clip } = item;
          const wallStart = (clip.start - fromTime) / rate;
          const wallEnd = (clip.start + clip.duration - fromTime) / rate;
          const startSample = Math.round(wallStart * sampleRate);
          const clipEnd = Math.round(wallEnd * sampleRate);
          const first = Math.max(mixed, startSample);
          const last = Math.min(mixed + count, clipEnd);
          if (last <= first) continue;
          activeCount += 1;
          const clipSpeed = clip.speed ?? 1;
          const effectiveSpeed = clipSpeed * rate;
          item.reader ??= new ClipReader(
            item.openFeed,
            clip.offset + (first / sampleRate - wallStart) * effectiveSpeed,
            clip.offset + clip.duration * clipSpeed,
            clip.volume,
            sampleRate,
            {
              in: Boolean(clip.fadeIn && first <= startSample + 1),
              out: clip.fadeOut,
            },
            effectiveSpeed,
          );
          await item.reader.addInto(mix, first - mixed, last - first);
          // Read to its end: its decoder is let go, as a phone has only a few.
          if (last >= clipEnd) item.reader.close();
          if (activeGeneration !== generation) break;
        }
        if (activeGeneration !== generation) break;

        if (activeCount > 1) {
          for (let index = 0; index < count; index++) {
            mix[0][index] = Math.max(-1, Math.min(1, mix[0][index]!));
            mix[1][index] = Math.max(-1, Math.min(1, mix[1][index]!));
          }
        }

        workletPort.postMessage(
          {
            type: "chunk",
            generation,
            left: mix[0],
            right: mix[1],
          },
          [mix[0].buffer, mix[1].buffer],
        );
        sentFrames += count;
        mixed += count;
      }
    } finally {
      for (const item of opened) item.reader?.close();
      for (const file of files.values()) file.dispose();
      if (activeGeneration === generation) {
        wakeWaiter = null;
      }
    }
  },
  stop: (generation) => {
    if (generation >= activeGeneration) {
      activeGeneration = generation;
      closeActivePort();
      wake();
    }
  },
};

expose(api);
