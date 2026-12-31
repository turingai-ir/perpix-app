import type { MediaFile } from "../storage/media-file";
import { transfer } from "comlink";

import {
  callback,
  createWorkerPort,
  type WorkerPort,
} from "@/shared/lib/worker";
import { CUT_FADE } from "../workers/audio-feed";
import { WsolaStretcher } from "../workers/time-stretch";
import { AudioClock } from "../model/audio-clock";
import type { AudioWorkerApi, DecodedPcm } from "../workers/audio.worker";
import { audioPieces } from "./audio-buffers";
import { pullStretchedChunk } from "./fallback-stretch";
import { ledger } from "./resource-ledger";

/** A stretch of a video's sound on the design's time. */
export interface AudioClip {
  file: MediaFile;
  /** When the clip starts and how long it runs, in design seconds. */
  start: number;
  duration: number;
  /** Where in the video the clip starts, in seconds. */
  offset: number;
  volume: number;
  speed?: number;
  /** An end that is a cut, where the sound is faded. */
  fadeIn?: boolean;
  fadeOut?: boolean;
}

/** How far ahead of the clock the fallback path schedules nodes. */
const AHEAD = 1.5;
const WAIT = 100;
/** How long the picture waits for the sound to start running before it goes on without it. */
const START_GRACE_MS = 1500;
const WORKLET_NAME = "studio-audio-output";

interface AudioSession {
  type: string;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const canUseWorklet = (context: AudioContext): boolean =>
  typeof AudioWorkletNode !== "undefined" &&
  typeof context.audioWorklet?.addModule === "function";

/**
 * The sound of the videos while the design plays, through one `AudioContext`. All the clips are mixed in an
 * audio Worker and streamed directly to an `AudioWorklet` ring buffer so UI/canvas spikes never cut the sound
 * (with an `AudioBufferSourceNode` fallback if `AudioWorklet` is unavailable).
 */
export class AudioPlayback {
  private context: AudioContext | null = null;
  private releaseContext: (() => void) | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private workletReady: Promise<boolean> | null = null;
  private workletStarted = false;
  private worker: WorkerPort<AudioWorkerApi> | null = null;
  private releaseWorker: (() => void) | null = null;
  private base = 0;
  private generation = 0;
  private nodes = new Set<AudioScheduledSourceNode>();
  private wasRunning = false;
  private active = false;
  private clock: AudioClock | null = null;

  private onInterrupted: (() => void) | null = null;

  /** `handler` is called when the system takes the sound away (a call, another app): the design should pause. */
  whenInterrupted(handler: (() => void) | null) {
    this.onInterrupted = handler;
  }

  private ensureContext(): AudioContext {
    if (this.context) return this.context;
    const session = (navigator as Navigator & { audioSession?: AudioSession })
      .audioSession;
    if (session) session.type = "playback";
    const context = new AudioContext({ latencyHint: "playback" });
    this.releaseContext = ledger.open("audio-context");
    context.addEventListener("statechange", () => {
      if (context.state === "running") this.wasRunning = true;
      else if (this.wasRunning && this.active) this.onInterrupted?.();
    });
    this.context = context;
    return context;
  }

  private ensureWorklet(context: AudioContext): Promise<boolean> {
    if (!canUseWorklet(context)) return Promise.resolve(false);
    if (this.workletReady) return this.workletReady;
    const url = new URL("../workers/audio-output.worklet.js", import.meta.url)
      .href;
    this.workletReady = context.audioWorklet
      .addModule(url)
      .then(() => {
        if (this.context !== context) return false;
        const node = new AudioWorkletNode(context, WORKLET_NAME, {
          numberOfInputs: 0,
          numberOfOutputs: 1,
          outputChannelCount: [2],
        });
        node.port.onmessage = (event: MessageEvent) => {
          const msg = event.data as {
            type?: string;
            generation?: number;
          } | null;
          if (
            msg?.type === "started" &&
            msg.generation === this.generation &&
            this.active
          ) {
            this.workletStarted = true;
          }
        };
        node.connect(context.destination);
        this.workletNode = node;
        return true;
      })
      .catch(() => false);
    return this.workletReady;
  }

  private ensureWorker(): WorkerPort<AudioWorkerApi> {
    if (this.worker) return this.worker;
    const port = createWorkerPort<AudioWorkerApi>(
      new Worker(new URL("../workers/audio.worker.ts", import.meta.url), {
        type: "module",
      }),
    );
    this.releaseWorker = ledger.open("worker");
    this.worker = port;
    return port;
  }

  /** Must be called in the same task as the user's tap on play, or iOS keeps the sound off. */
  start(clips: readonly AudioClip[], time: number, rate = 1) {
    this.stop();
    const audible = clips.filter(
      (clip) => clip.start + clip.duration > time && clip.volume > 0,
    );
    if (audible.length === 0) return;
    const context = this.ensureContext();
    void context.resume().catch(() => {});
    const generation = ++this.generation;
    this.active = true;
    this.base = context.currentTime;
    const useWorklet = canUseWorklet(context);
    this.clock = new AudioClock({
      startTime: time,
      rate,
      graceMs: START_GRACE_MS,
      contextTime: () => context.currentTime,
      isRunning: () =>
        context.state === "running" && (!useWorklet || this.workletStarted),
      wallTime: () => performance.now(),
    });
    if (useWorklet) {
      void this.startWorklet(context, audible, time, generation, rate).catch(
        () => {},
      );
      return;
    }
    this.startFallback(context, audible, time, generation, rate);
  }

  private async startWorklet(
    context: AudioContext,
    clips: readonly AudioClip[],
    time: number,
    generation: number,
    rate: number,
  ) {
    const ready = await this.ensureWorklet(context);
    if (generation !== this.generation || !this.active) return;
    if (!ready || !this.workletNode) {
      this.workletStarted = true;
      this.startFallback(context, clips, time, generation, rate);
      return;
    }
    const channel = new MessageChannel();
    this.workletNode.port.postMessage(
      { type: "connect", port: channel.port2 },
      [channel.port2],
    );
    this.workletNode.port.postMessage({ type: "reset", generation });

    const worker = this.ensureWorker();
    const decodeBytes = async (bytes: ArrayBuffer): Promise<DecodedPcm> => {
      const buffer = await context.decodeAudioData(bytes);
      const left = buffer.getChannelData(0).slice();
      const right =
        buffer.numberOfChannels > 1
          ? buffer.getChannelData(1).slice()
          : left.slice();
      return transfer({ left, right, sampleRate: buffer.sampleRate }, [
        left.buffer,
        right.buffer,
      ]);
    };
    await worker.api.start(
      clips,
      time,
      context.sampleRate,
      generation,
      transfer(channel.port1, [channel.port1]),
      callback(decodeBytes),
      rate,
    );
  }

  private startFallback(
    context: AudioContext,
    clips: readonly AudioClip[],
    time: number,
    generation: number,
    rate = 1,
  ) {
    for (const clip of clips) {
      void this.scheduleFallback(context, clip, time, generation, rate).catch(
        () => {},
      );
    }
  }

  /** The design's time by the sound's clock while it plays, so picture and sound do not drift apart. */
  time(): number | null {
    if (!this.active || !this.clock) return null;
    const time = this.clock.read();
    // The sound never started: it must not begin later, out of step with the picture that went on without it.
    if (this.clock.gaveUp) this.stop();
    return time;
  }

  private async scheduleFallback(
    context: AudioContext,
    clip: AudioClip,
    time: number,
    generation: number,
    rate: number,
  ) {
    const gain = context.createGain();
    gain.gain.value = clip.volume;
    gain.connect(context.destination);
    // Eased in and out where the clip was cut, so the join does not click.
    const moment = (at: number) => Math.max(0, this.base + (at - time) / rate);
    if (clip.fadeIn) {
      gain.gain.setValueAtTime(0, moment(clip.start));
      gain.gain.linearRampToValueAtTime(
        clip.volume,
        moment(clip.start) + CUT_FADE,
      );
    }
    if (clip.fadeOut) {
      const end = moment(clip.start + clip.duration);
      gain.gain.setValueAtTime(clip.volume, Math.max(0, end - CUT_FADE));
      gain.gain.linearRampToValueAtTime(0, end);
    }
    const clipSpeed = clip.speed ?? 1;
    const effectiveRate = rate * clipSpeed;
    const useStretch = Math.abs(effectiveRate - 1) > 1e-4;
    const from = clip.offset + Math.max(0, time - clip.start) * clipSpeed;
    const to = clip.offset + clip.duration * clipSpeed;
    // A clip far ahead is not decoded yet: a video with its pauses left out is many of them.
    while (
      generation === this.generation &&
      this.base + (clip.start - time) / rate - context.currentTime > AHEAD * 2
    ) {
      await sleep(WAIT);
    }
    if (generation !== this.generation) return;
    let stretcher: WsolaStretcher | null = null;
    let nextAt = 0;
    let outRate = context.sampleRate;
    const playStretched = (
      chunk: [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>] | null,
    ) => {
      if (!chunk || generation !== this.generation) return;
      const [left, right] = chunk;
      const stretched = context.createBuffer(2, left.length, outRate);
      stretched.copyToChannel(left, 0);
      stretched.copyToChannel(right, 1);
      const node = context.createBufferSource();
      node.buffer = stretched;
      node.playbackRate.value = 1;
      node.connect(gain);
      const startAt = Math.max(nextAt, context.currentTime);
      node.start(startAt);
      nextAt = startAt + stretched.duration;
      this.nodes.add(node);
      node.onended = () => this.nodes.delete(node);
    };
    const pieces = audioPieces(clip.file, context, from, to);
    try {
      for await (const { buffer, timestamp, offset } of pieces) {
        if (generation !== this.generation) break;
        // `offset` into the buffer is `timestamp` in the video, which is this moment on the sound's clock.
        const at =
          this.base +
          (clip.start + (timestamp - clip.offset) / clipSpeed - time) / rate;
        const skip = Math.max(
          0,
          from - timestamp,
          (context.currentTime - at) * effectiveRate,
        );
        const length =
          Math.min(buffer.duration - offset, to - timestamp) - skip;
        if (length > 0) {
          if (useStretch) {
            const srcStart = Math.min(
              buffer.length,
              Math.max(0, Math.round((offset + skip) * buffer.sampleRate)),
            );
            const srcEnd = Math.min(
              buffer.length,
              srcStart + Math.round(length * buffer.sampleRate),
            );
            if (srcEnd > srcStart) {
              const srcL = buffer.getChannelData(0).subarray(srcStart, srcEnd);
              const srcR =
                buffer.numberOfChannels > 1
                  ? buffer.getChannelData(1).subarray(srcStart, srcEnd)
                  : srcL;
              if (!stretcher) {
                outRate = buffer.sampleRate;
                stretcher = new WsolaStretcher(effectiveRate, outRate, outRate);
                nextAt = Math.max(at, context.currentTime);
              }
              stretcher.pushInput(srcL, srcR);
              playStretched(pullStretchedChunk(stretcher, false));
            }
          } else {
            const node = context.createBufferSource();
            node.buffer = buffer;
            node.playbackRate.value = 1;
            node.connect(gain);
            node.start(Math.max(at, context.currentTime), offset + skip, length);
            this.nodes.add(node);
            node.onended = () => this.nodes.delete(node);
          }
        }
        while (
          generation === this.generation &&
          (useStretch ? nextAt : at) - context.currentTime > AHEAD
        ) {
          await sleep(WAIT);
        }
      }
      if (stretcher && generation === this.generation) {
        playStretched(pullStretchedChunk(stretcher, true));
      }
    } finally {
      await pieces.return();
    }
  }

  stop() {
    // A scheduling loop that is still decoding sees the new generation and ends.
    this.generation++;
    this.active = false;
    this.workletStarted = false;
    this.clock = null;
    this.workletNode?.port.postMessage({
      type: "reset",
      generation: this.generation,
    });
    if (this.worker) void this.worker.api.stop(this.generation);
    for (const node of this.nodes) {
      try {
        node.stop();
      } catch {
        // A node that has not started yet cannot be stopped twice; it is dropped all the same.
      }
    }
    this.nodes.clear();
  }

  dispose() {
    this.stop();
    this.onInterrupted = null;
    this.workletNode?.disconnect();
    this.workletNode = null;
    this.workletReady = null;
    this.worker?.dispose();
    this.worker = null;
    this.releaseWorker?.();
    this.releaseWorker = null;
    void this.context?.close().catch(() => {});
    this.context = null;
    this.releaseContext?.();
    this.releaseContext = null;
  }
}
